"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Plus,
  Edit,
  Trash2,
  Tag,
  Search,
  Copy,
  Calendar,
  CheckCircle2,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { couponService } from "@/services/couponService";
import { DashboardShell, StatCard, TableCard, EmptyState, thCls, tdCls } from "@/components/dashboard-ui";

interface Coupon {
  _id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minimumAmount: number;
  maximumDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  validFrom: string;
  validUntil: string;
  applicableCategories: string[];
  applicableProducts: string[];
  createdAt: string;
  updatedAt: string;
}

export default function CouponsAdminPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  
  const [formData, setFormData] = useState({
    code: "",
    discountType: "percentage",
    discountValue: "",
    minimumAmount: "",
    maximumDiscount: "",
    usageLimit: "",
    validUntil: "",
    applicableCategories: "",
    applicableProducts: "",
  });

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const allCoupons = await couponService.getCoupons();
      setCoupons(allCoupons);
    } catch (error) {
      console.error("Error fetching coupons:", error);
      toast.error("Failed to fetch coupons");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCoupon = async () => {
    try {
      const data = {
        code: formData.code,
        discountType: formData.discountType as any,
        discountValue: parseFloat(formData.discountValue),
        minimumAmount: parseFloat(formData.minimumAmount) || 0,
        maximumDiscount: formData.maximumDiscount ? parseFloat(formData.maximumDiscount) : null,
        usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : null,
        validUntil: new Date(formData.validUntil).toISOString(),
        validFrom: new Date().toISOString(),
        applicableCategories: formData.applicableCategories
          .split(",")
          .map((cat) => cat.trim())
          .filter((cat) => cat),
        applicableProducts: formData.applicableProducts
          .split(",")
          .map((id) => id.trim())
          .filter((id) => id),
      };

      await couponService.createCoupon(data);
      toast.success("Coupon created successfully!");
      setShowCreateDialog(false);
      resetForm();
      fetchCoupons();
    } catch (error: any) {
      toast.error("Failed to create coupon");
    }
  };

  const handleUpdateCoupon = async () => {
    if (!editingCoupon) return;

    try {
      const data = {
        code: formData.code,
        discountType: formData.discountType as any,
        discountValue: parseFloat(formData.discountValue),
        minimumAmount: parseFloat(formData.minimumAmount) || 0,
        maximumDiscount: formData.maximumDiscount ? parseFloat(formData.maximumDiscount) : null,
        usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : null,
        isActive: editingCoupon.isActive,
        validUntil: new Date(formData.validUntil).toISOString(),
        applicableCategories: formData.applicableCategories
          .split(",")
          .map((cat) => cat.trim())
          .filter((cat) => cat),
        applicableProducts: formData.applicableProducts
          .split(",")
          .map((id) => id.trim())
          .filter((id) => id),
      };

      await couponService.updateCoupon(editingCoupon._id, data);
      toast.success("Coupon updated successfully!");
      setShowEditDialog(false);
      setEditingCoupon(null);
      resetForm();
      fetchCoupons();
    } catch (error: any) {
      toast.error("Failed to update coupon");
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    if (!confirm("Are you sure you want to delete this coupon?")) return;

    try {
      await couponService.deleteCoupon(id);
      toast.success("Coupon deleted successfully!");
      fetchCoupons();
    } catch (error: any) {
      toast.error("Failed to delete coupon");
    }
  };

  const handleEditCoupon = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue.toString(),
      minimumAmount: coupon.minimumAmount.toString(),
      maximumDiscount: coupon.maximumDiscount?.toString() || "",
      usageLimit: coupon.usageLimit?.toString() || "",
      validUntil: coupon.validUntil.split("T")[0],
      applicableCategories: coupon.applicableCategories?.join(", ") || "",
      applicableProducts: coupon.applicableProducts?.join(", ") || "",
    });
    setShowEditDialog(true);
  };

  const resetForm = () => {
    setFormData({
      code: "",
      discountType: "percentage",
      discountValue: "",
      minimumAmount: "",
      maximumDiscount: "",
      usageLimit: "",
      validUntil: "",
      applicableCategories: "",
      applicableProducts: "",
    });
  };

  const getCouponStatus = (coupon: Coupon) => {
    const now = new Date();
    const validFrom = new Date(coupon.validFrom);
    const validUntil = new Date(coupon.validUntil);

    if (!coupon.isActive) return "inactive";
    if (now < validFrom) return "scheduled";
    if (now > validUntil) return "expired";
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) return "used_up";
    return "active";
  };

  const filteredCoupons = coupons.filter((coupon) => {
    const matchesSearch = coupon.code.toLowerCase().includes(searchTerm.toLowerCase());
    const status = getCouponStatus(coupon);
    const matchesStatus = filterStatus === "all" || filterStatus === status;
    return matchesSearch && matchesStatus;
  });

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success("Coupon code copied!");
  };


  const statusMeta: Record<string, { label: string; cls: string }> = {
    active: { label: "Active", cls: "bg-emerald-50 text-emerald-700 ring-emerald-600/20" },
    scheduled: { label: "Scheduled", cls: "bg-sky-50 text-sky-700 ring-sky-600/20" },
    expired: { label: "Expired", cls: "bg-slate-100 text-slate-600 ring-slate-500/20" },
    used_up: { label: "Used up", cls: "bg-amber-50 text-amber-700 ring-amber-600/20" },
    inactive: { label: "Disabled", cls: "bg-rose-50 text-rose-700 ring-rose-600/20" },
  };

  const StatusPill = ({ coupon }: { coupon: Coupon }) => {
    const m = statusMeta[getCouponStatus(coupon)];
    return (
      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${m.cls}`}>
        {m.label}
      </span>
    );
  };

  const countBy = (s: string) => coupons.filter((c) => getCouponStatus(c) === s).length;
  const totalRedemptions = coupons.reduce((sum, c) => sum + (c.usedCount || 0), 0);

  const filters = [
    { v: "all", l: "All" },
    { v: "active", l: "Active" },
    { v: "scheduled", l: "Scheduled" },
    { v: "expired", l: "Expired" },
    { v: "used_up", l: "Used up" },
    { v: "inactive", l: "Disabled" },
  ];

  const fmtDate = (d: string) =>
    new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

  const renderForm = (p: string) => (
    <div className="space-y-4 py-1">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor={`${p}code`}>Coupon Code *</Label>
          <Input
            id={`${p}code`}
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
            placeholder="SUMMER20"
            className="font-mono"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Discount Type *</Label>
          <Select value={formData.discountType} onValueChange={(value) => setFormData({ ...formData, discountType: value })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="percentage">Percentage</SelectItem>
              <SelectItem value="fixed">Fixed Amount</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${p}discountValue`}>Discount Value *</Label>
          <Input
            id={`${p}discountValue`}
            type="number"
            value={formData.discountValue}
            onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
            placeholder={formData.discountType === "percentage" ? "20" : "10"}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${p}minimumAmount`}>Minimum Order Amount</Label>
          <Input
            id={`${p}minimumAmount`}
            type="number"
            value={formData.minimumAmount}
            onChange={(e) => setFormData({ ...formData, minimumAmount: e.target.value })}
            placeholder="0"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${p}maximumDiscount`}>
            {formData.discountType === "percentage" ? "Maximum Discount" : "Not applicable"}
          </Label>
          <Input
            id={`${p}maximumDiscount`}
            type="number"
            value={formData.maximumDiscount}
            onChange={(e) => setFormData({ ...formData, maximumDiscount: e.target.value })}
            placeholder={formData.discountType === "percentage" ? "50" : "N/A"}
            disabled={formData.discountType === "fixed"}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${p}usageLimit`}>Usage Limit</Label>
          <Input
            id={`${p}usageLimit`}
            type="number"
            value={formData.usageLimit}
            onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
            placeholder="No limit"
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${p}validUntil`}>Valid Until *</Label>
        <Input
          id={`${p}validUntil`}
          type="date"
          value={formData.validUntil}
          onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${p}applicableCategories`}>Applicable Categories (comma-separated)</Label>
        <Input
          id={`${p}applicableCategories`}
          value={formData.applicableCategories}
          onChange={(e) => setFormData({ ...formData, applicableCategories: e.target.value })}
          placeholder="e.g., electronics, clothing"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${p}applicableProducts`}>Applicable Product IDs (comma-separated)</Label>
        <Textarea
          id={`${p}applicableProducts`}
          value={formData.applicableProducts}
          onChange={(e) => setFormData({ ...formData, applicableProducts: e.target.value })}
          placeholder="Enter product IDs separated by commas"
          rows={3}
        />
      </div>
    </div>
  );

  const primaryBtn = "bg-orange-500 hover:bg-orange-600 text-white";

  return (
    <DashboardShell
      role="admin"
      title="Coupons"
      breadcrumb={["Admin", "Coupons"]}
      description="Manage discounts and promotions for your customers"
      actions={
        <Button onClick={() => { resetForm(); setShowCreateDialog(true); }} className={primaryBtn}>
          <Plus className="mr-1.5 h-4 w-4" /> Create Coupon
        </Button>
      }
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total coupons" value={coupons.length} icon={Tag} tone="indigo" />
        <StatCard label="Active" value={countBy("active")} icon={CheckCircle2} tone="emerald" />
        <StatCard label="Scheduled / expired" value={`${countBy("scheduled")} / ${countBy("expired")}`} icon={Calendar} tone="amber" />
        <StatCard label="Redemptions" value={totalRedemptions} icon={ShoppingBag} tone="sky" />
      </div>

      <TableCard>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input
              placeholder="Search coupon code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {filters.map((f) => (
              <button
                key={f.v}
                onClick={() => setFilterStatus(f.v)}
                className={`rounded-full px-3 py-1 text-xs font-medium border transition ${
                  filterStatus === f.v
                    ? "bg-orange-500 border-orange-500 text-white"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {f.l}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px]">
              <thead>
                <tr>
                  <th className={thCls}>Code</th>
                  <th className={thCls}>Discount</th>
                  <th className={thCls}>Usage / Limit</th>
                  <th className={thCls}>Min Order</th>
                  <th className={thCls}>Expiry</th>
                  <th className={thCls}>Status</th>
                  <th className={`${thCls} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className={tdCls}><div className="h-6 w-24 rounded-md bg-slate-200/70" /></td>
                    <td className={tdCls}><div className="h-4 w-16 rounded bg-slate-200/70" /></td>
                    <td className={tdCls}><div className="h-4 w-20 rounded bg-slate-200/70" /></td>
                    <td className={tdCls}><div className="h-4 w-14 rounded bg-slate-200/70" /></td>
                    <td className={tdCls}><div className="h-4 w-24 rounded bg-slate-200/70" /></td>
                    <td className={tdCls}><div className="h-5 w-16 rounded-full bg-slate-200/70" /></td>
                    <td className={`${tdCls} text-right`}><div className="ml-auto h-7 w-16 rounded bg-slate-200/70" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : filteredCoupons.length === 0 ? (
          <EmptyState
            icon={Tag}
            title="No coupons found"
            text={coupons.length === 0 ? "Create your first coupon to get started." : "Try adjusting your search or filters."}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px]">
              <thead>
                <tr>
                  <th className={thCls}>Code</th>
                  <th className={thCls}>Discount</th>
                  <th className={thCls}>Usage / Limit</th>
                  <th className={thCls}>Min Order</th>
                  <th className={thCls}>Expiry</th>
                  <th className={thCls}>Status</th>
                  <th className={`${thCls} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCoupons.map((coupon) => {
                  const pct = coupon.usageLimit ? Math.min(100, (coupon.usedCount / coupon.usageLimit) * 100) : 0;
                  return (
                    <tr key={coupon._id} className="hover:bg-orange-50/40 transition-colors">
                      <td className={tdCls}>
                        <button
                          onClick={() => handleCopyCode(coupon.code)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-orange-300 bg-orange-50 px-2.5 py-1 font-mono text-xs font-semibold text-orange-700 hover:bg-orange-100 transition-colors"
                          title="Copy code"
                        >
                          {coupon.code} <Copy className="h-3 w-3" />
                        </button>
                      </td>
                      <td className={tdCls}>
                        <p className="font-semibold text-slate-900">
                          {coupon.discountType === "percentage" ? `${coupon.discountValue}% OFF` : `$${coupon.discountValue} OFF`}
                        </p>
                        {coupon.discountType === "percentage" && coupon.maximumDiscount ? (
                          <p className="text-[11px] text-slate-500">Max ${coupon.maximumDiscount}</p>
                        ) : null}
                      </td>
                      <td className={tdCls}>
                        <p className="text-xs text-slate-600">
                          <span className="font-semibold text-slate-900">{coupon.usedCount}</span>
                          {coupon.usageLimit ? ` / ${coupon.usageLimit}` : " / ∞"}
                        </p>
                        {coupon.usageLimit ? (
                          <div className="mt-1 h-1.5 w-24 rounded-full bg-slate-100 overflow-hidden">
                            <div className="h-1.5 rounded-full bg-orange-500" style={{ width: `${pct}%` }} />
                          </div>
                        ) : null}
                      </td>
                      <td className={`${tdCls} text-xs font-medium text-slate-700 whitespace-nowrap`}>
                        {coupon.minimumAmount > 0 ? `$${coupon.minimumAmount}` : <span className="text-slate-400">No min</span>}
                      </td>
                      <td className={`${tdCls} text-xs whitespace-nowrap`}>
                        <p className="font-medium text-slate-700">{fmtDate(coupon.validUntil)}</p>
                        <p className="text-[11px] text-slate-400">From {fmtDate(coupon.validFrom)}</p>
                      </td>
                      <td className={tdCls}><StatusPill coupon={coupon} /></td>
                      <td className={`${tdCls} text-right`}>
                        <div className="inline-flex gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-600 hover:text-orange-600 hover:bg-orange-50" onClick={() => handleEditCoupon(coupon)} title="Edit">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-rose-500 hover:bg-rose-50 hover:text-rose-600" onClick={() => handleDeleteCoupon(coupon._id)} title="Delete">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </TableCard>

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Coupon</DialogTitle>
            <DialogDescription>Configure discount rules, usage limits, and validity dates.</DialogDescription>
          </DialogHeader>
          {renderForm("")}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>Cancel</Button>
            <Button onClick={handleCreateCoupon} className={primaryBtn}>Create Coupon</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Coupon</DialogTitle>
            <DialogDescription>Update discount settings and applicability for {editingCoupon?.code}.</DialogDescription>
          </DialogHeader>
          {renderForm("edit-")}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>Cancel</Button>
            <Button onClick={handleUpdateCoupon} className={primaryBtn}>Update Coupon</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}
