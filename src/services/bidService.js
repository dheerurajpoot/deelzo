import { db } from "@/lib/firebase";
import { ref, set, get, push, update, query, orderByChild, equalTo } from "firebase/database";

export const bidService = {
    async placeBid(bidData) {
        const bidsRef = ref(db, 'bids');
        const newBidRef = push(bidsRef);
        const data = {
            ...bidData,
            status: bidData.status || 'pending',
            createdAt: new Date().toISOString()
        };
        await set(newBidRef, data);
        return { _id: newBidRef.key, ...data };
    },

    async updateBidStatus(bidId, status) {
        if (!bidId) throw new Error("Bid ID required");
        const bidRef = ref(db, `bids/${bidId}`);
        await update(bidRef, {
            status,
            updatedAt: new Date().toISOString()
        });
        return { _id: bidId, status };
    },

    async getListingBids(listingId) {
        if (!listingId) return [];
        const bidsRef = ref(db, 'bids');
        const bidsQuery = query(bidsRef, orderByChild('listing'), equalTo(listingId));
        const snapshot = await get(bidsQuery);
        if (!snapshot.exists()) return [];
        
        const bids = [];
        snapshot.forEach((child) => {
            bids.push({ _id: child.key, ...child.val() });
        });

        // Populate bidder info
        const { userService } = await import("./userService");
        const populatedBids = await Promise.all(bids.map(async (bid) => {
            if (typeof bid.bidder === 'string') {
                const bidderData = await userService.getUser(bid.bidder);
                return {
                    ...bid,
                    bidder: bidderData
                        ? { _id: bid.bidder, name: bidderData.name, phone: bidderData.phone, avatar: bidderData.avatar }
                        : { _id: bid.bidder, name: bid.bidderName || "Anonymous", phone: "Hidden" }
                };
            }
            return bid;
        }));

        return populatedBids.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    async getAllBids() {
        const bidsRef = ref(db, 'bids');
        const snapshot = await get(bidsRef);
        if (!snapshot.exists()) return [];

        const bids = [];
        snapshot.forEach((child) => {
            bids.push({ _id: child.key, ...child.val() });
        });

        const [{ userService }, { listingService }] = await Promise.all([
            import("./userService"),
            import("./listingService"),
        ]);

        const [allUsers, allListingsRes] = await Promise.all([
            userService.getAllUsers().catch(() => []),
            listingService.getListings({ limit: 1000 }).catch(() => ({ listings: [] })),
        ]);

        const userMap = new Map((Array.isArray(allUsers) ? allUsers : []).map((u) => [u._id, u]));
        const listingMap = new Map(
            (Array.isArray(allListingsRes?.listings) ? allListingsRes.listings : []).map((l) => [l._id, l])
        );

        const populated = bids.map((bid) => {
            const bidderId = typeof bid.bidder === 'string' ? bid.bidder : bid.bidder?._id;
            const bidderObj = bidderId ? userMap.get(bidderId) : null;
            const listingId = typeof bid.listing === 'string' ? bid.listing : bid.listing?._id;
            const listingObj = listingId ? listingMap.get(listingId) : null;
            const sellerId = bid.sellerId || (typeof listingObj?.seller === 'string' ? listingObj.seller : listingObj?.seller?._id);

            return {
                ...bid,
                sellerId,
                bidder: bidderObj
                    ? { _id: bidderObj._id, name: bidderObj.name, email: bidderObj.email, phone: bidderObj.phone }
                    : typeof bid.bidder === 'object' && bid.bidder
                    ? bid.bidder
                    : { _id: bidderId || '', name: bid.bidderName || "Anonymous", phone: "Hidden" },
                listingObj: listingObj
                    ? { _id: listingObj._id, title: listingObj.title, slug: listingObj.slug, price: listingObj.price, seller: listingObj.seller }
                    : null,
            };
        });

        return populated.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }
};
