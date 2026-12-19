import { db } from "@/lib/firebase";
import { 
    ref, 
    set, 
    get, 
    update, 
    query, 
    orderByChild, 
    equalTo 
} from "firebase/database";

export const userService = {
    // Get user by ID
    async getUser(userId) {
        if (!userId || typeof userId !== 'string') {
            console.error("Invalid userId provided to getUser:", userId);
            return null;
        }
        const userRef = ref(db, `users/${userId}`);
        const snapshot = await get(userRef);
        return snapshot.exists() ? { _id: userId, ...snapshot.val() } : null;
    },

    // Get user by email
    async getUserByEmail(email) {
        const usersRef = ref(db, 'users');
        const userQuery = query(usersRef, orderByChild('email'), equalTo(email.toLowerCase()));
        const snapshot = await get(userQuery);
        if (snapshot.exists()) {
            const users = snapshot.val();
            const userId = Object.keys(users)[0];
            return { _id: userId, ...users[userId] };
        }
        return null;
    },

    // Create user profile in RTDB
    async createUserProfile(userId, data) {
        const userRef = ref(db, `users/${userId}`);
        await set(userRef, {
            ...data,
            createdAt: new Date().toISOString(),
            role: data.role || 'user',
            isEmailVerified: data.isEmailVerified || false,
            isActive: 'active'
        });
    },

    // Update user profile
    async updateUserProfile(userId, data) {
        const userRef = ref(db, `users/${userId}`);
        await update(userRef, {
            ...data,
            updatedAt: new Date().toISOString()
        });
    },

    // Get all users (Simple list for joins)
    async getUsers() {
        const usersRef = ref(db, 'users');
        const snapshot = await get(usersRef);
        if (!snapshot.exists()) return [];
        
        const users = [];
        snapshot.forEach((child) => {
            users.push({ _id: child.key, ...child.val() });
        });
        return users;
    },

    // Get all users (Admin with full stats)
    async getAllUsers() {
        const users = await this.getUsers();
        // Compute dynamic counts for listings, orders, and blogs
        try {
            const [ordersSnap, listingsSnap, blogsSnap] = await Promise.all([
                get(ref(db, 'orders')),
                get(ref(db, 'listings')),
                get(ref(db, 'blogs'))
            ]);

            const orderCounts = {};
            const listingCounts = {};
            const blogCounts = {};

            if (ordersSnap.exists()) {
                ordersSnap.forEach(child => {
                    const o = child.val();
                    if (o.user) orderCounts[o.user] = (orderCounts[o.user] || 0) + 1;
                });
            }

            if (listingsSnap.exists()) {
                listingsSnap.forEach(child => {
                    const l = child.val();
                    if (l.seller) listingCounts[l.seller] = (listingCounts[l.seller] || 0) + 1;
                });
            }

            if (blogsSnap.exists()) {
                blogsSnap.forEach(child => {
                    const b = child.val();
                    if (b.author) blogCounts[b.author] = (blogCounts[b.author] || 0) + 1;
                });
            }

            users.forEach(u => {
                u.orderCount = orderCounts[u._id] || 0;
                u.listings = { length: listingCounts[u._id] || 0 };
                u.blogCount = blogCounts[u._id] || 0;
            });
        } catch (e) {
            console.error("Failed to compute counts for users", e);
        }

        return users.sort((a, b) => {
            const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return dateB - dateA;
        });
    },

    async getUserRatings(userId) {
        if (!userId || typeof userId !== 'string') return [];
        const ratingsRef = ref(db, `ratings/${userId}`);
        const snapshot = await get(ratingsRef);
        if (!snapshot.exists()) return [];
        const entries = [];
        snapshot.forEach((child) => {
            entries.push({ _id: child.key, ...child.val() });
        });
        return entries.sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
    },

    async rateUser(targetUserId, rater, ratingValue, comment = "") {
        if (!targetUserId || !rater?._id) throw new Error("Missing user or rater");
        const cleanRating = Math.min(5, Math.max(1, Number(ratingValue) || 5));
        const ratingRef = ref(db, `ratings/${targetUserId}/${rater._id}`);
        const existingSnap = await get(ratingRef);
        const now = new Date().toISOString();
        const payload = {
            raterId: rater._id,
            raterName: rater.name || "Deelzo Member",
            raterAvatar: rater.avatar || "",
            rating: cleanRating,
            comment: (comment || "").trim(),
            createdAt: existingSnap.exists() ? (existingSnap.val().createdAt || now) : now,
            updatedAt: now,
        };
        await set(ratingRef, payload);

        const allSnap = await get(ref(db, `ratings/${targetUserId}`));
        const entries = [];
        let sum = 0;
        if (allSnap.exists()) {
            allSnap.forEach((child) => {
                const val = child.val();
                entries.push({ _id: child.key, ...val });
                sum += Number(val.rating) || 0;
            });
        }
        const reviewsCount = entries.length;
        const avgRating = reviewsCount > 0 ? Number((sum / reviewsCount).toFixed(2)) : cleanRating;

        await update(ref(db, `users/${targetUserId}`), {
            rating: avgRating,
            reviews: reviewsCount,
            updatedAt: now,
        });

        return {
            rating: avgRating,
            reviews: reviewsCount,
            entries: entries.sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0)),
        };
    }
};
