"use client";

import { useState, useEffect, useCallback } from "react";
import useUpload from "@/utils/useUpload";
import { Spinner } from "@/components/AgentDashboard/Spinner";
import { DashboardHeader } from "@/components/AgentDashboard/DashboardHeader";
import { DashboardTabs } from "@/components/AgentDashboard/DashboardTabs";
import { SuccessToast } from "@/components/AgentDashboard/SuccessToast";
import { OverviewTab } from "@/components/AgentDashboard/OverviewTab";
import { ListingsTab } from "@/components/AgentDashboard/ListingsTab";
import { LeadsTab } from "@/components/AgentDashboard/LeadsTab";

export default function AgentDashboardPage() {
  const [agent, setAgent] = useState(null);
  const [listings, setListings] = useState([]);
  const [leads, setLeads] = useState([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [showForm, setShowForm] = useState(false);
  const [editingListing, setEditingListing] = useState(null);
  const [selectedImages, setSelectedImages] = useState([]);
  const [upload, { loading: uploading }] = useUpload();
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [statusFilter, setStatusFilter] = useState("All");

  const defaultForm = {
    title: "",
    price: "",
    location: "",
    propertyType: "House",
    bedrooms: "",
    bathrooms: "",
    parking: "0",
    shortDescription: "",
    fullDescription: "",
    listingType: "For Sale",
    availabilityStatus: "active",
  };
  const [form, setForm] = useState(defaultForm);

  useEffect(() => {
    const agentData = localStorage.getItem("agent");
    if (!agentData) {
      window.location.href = "/agent/signin";
      return;
    }
    const parsed = JSON.parse(agentData);
    setAgent(parsed);
    fetchListings(parsed.id);
  }, []);

  const fetchListings = useCallback(async (agentId) => {
    try {
      const res = await fetch(`/api/listings?agentId=${agentId}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setListings(data.listings || []);
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchLeads = useCallback(async (agentId) => {
    setLeadsLoading(true);
    try {
      const res = await fetch(`/api/leads?agentId=${agentId}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      const enriched = await Promise.all(
        (data.leads || []).map(async (lead) => {
          if (!lead.email) return lead;
          try {
            const jr = await fetch(
              `/api/journey?email=${encodeURIComponent(lead.email)}`,
            );
            const jd = await jr.json();
            return { ...lead, journey: jd.journey || null };
          } catch {
            return lead;
          }
        }),
      );
      setLeads(enriched);
    } catch {
      setLeads([]);
    } finally {
      setLeadsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "leads" && agent && leads.length === 0)
      fetchLeads(agent.id);
  }, [activeTab, agent]);

  const resetForm = () => {
    setForm(defaultForm);
    setSelectedImages([]);
    setEditingListing(null);
    setFormError(null);
  };

  const handleEditListing = (listing) => {
    setEditingListing(listing);
    setForm({
      title: listing.title,
      price: listing.price,
      location: listing.location,
      propertyType: listing.property_type,
      bedrooms: listing.bedrooms || "",
      bathrooms: listing.bathrooms || "",
      parking: listing.parking || "0",
      shortDescription: listing.short_description || "",
      fullDescription: listing.full_description || "",
      listingType: listing.listing_type,
      availabilityStatus: listing.availability_status,
    });
    let imgs = [];
    if (listing.images) {
      imgs =
        typeof listing.images === "string"
          ? JSON.parse(listing.images)
          : Array.isArray(listing.images)
            ? listing.images
            : [];
    }
    if (imgs.length === 0 && listing.image_url)
      imgs = [{ url: listing.image_url, isMain: true }];
    setSelectedImages(
      imgs.map((img) => ({
        preview: img.url,
        url: img.url,
        isMain: img.isMain || false,
      })),
    );
    setShowForm(true);
  };

  const handleAddImages = (newImgs) => {
    setSelectedImages((prev) => {
      const combined = [...prev, ...newImgs];
      if (!combined.some((i) => i.isMain) && combined.length > 0)
        combined[0].isMain = true;
      return combined;
    });
  };
  const handleRemoveImage = (idx) =>
    setSelectedImages((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (prev[idx]?.isMain && next.length > 0)
        next[0] = { ...next[0], isMain: true };
      return next;
    });
  const handleSetMain = (idx) =>
    setSelectedImages((prev) =>
      prev.map((img, i) => ({ ...img, isMain: i === idx })),
    );
  const handleMoveImage = (idx, dir) => {
    const newIdx = dir === "left" ? idx - 1 : idx + 1;
    setSelectedImages((prev) => {
      if (newIdx < 0 || newIdx >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[newIdx]] = [next[newIdx], next[idx]];
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    try {
      const finalImages = [];
      for (const img of selectedImages) {
        if (img.url) {
          finalImages.push({ url: img.url, isMain: img.isMain });
        } else if (img.preview) {
          const { url, error } = await upload({ base64: img.preview });
          if (error) throw new Error("Image upload failed: " + error);
          finalImages.push({ url, isMain: img.isMain });
        }
      }
      const method = editingListing ? "PUT" : "POST";
      const endpoint = editingListing
        ? `/api/listings/${editingListing.id}`
        : "/api/listings";
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          images: finalImages,
          agentId: agent.id,
          agentContact: `${agent.full_name}${agent.agency_name ? ` - ${agent.agency_name}` : ""}`,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to save listing");
      }
      setSuccessMsg(
        editingListing ? "Listing updated!" : "Listing added successfully!",
      );
      setTimeout(() => setSuccessMsg(null), 3000);
      await fetchListings(agent.id);
      setShowForm(false);
      resetForm();
    } catch (err) {
      console.error(err);
      setFormError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this listing permanently?")) return;
    try {
      await fetch(`/api/listings/${id}`, { method: "DELETE" });
      await fetchListings(agent.id);
    } catch {
      alert("Failed to delete listing");
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await fetch(`/api/listings/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ availabilityStatus: status }),
      });
      if (res.ok) {
        setSuccessMsg(`Listing marked as ${status}!`);
        setTimeout(() => setSuccessMsg(null), 3000);
        await fetchListings(agent.id);
      }
    } catch {
      alert("Failed to update status");
    }
  };

  const handleLeadStatusUpdate = (leadId, newStatus) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status: newStatus } : l)),
    );
  };

  const handleSignOut = () => {
    localStorage.removeItem("agent");
    window.location.href = "/";
  };

  const handleFormChange = (key, value) => {
    setForm((p) => ({ ...p, [key]: value }));
  };

  const newLeadsCount = leads.filter(
    (l) => !l.status || l.status === "New",
  ).length;

  if (!agent)
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Spinner size={12} />
      </div>
    );

  const TABS = [
    { id: "overview", label: "Overview" },
    { id: "listings", label: `Listings (${listings.length})` },
    {
      id: "leads",
      label: `Leads${newLeadsCount > 0 ? ` • ${newLeadsCount} new` : leads.length > 0 ? ` (${leads.length})` : ""}`,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader agent={agent} onSignOut={handleSignOut} />
      <DashboardTabs
        tabs={TABS}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
      <SuccessToast message={successMsg} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "overview" && (
          <OverviewTab
            listings={listings}
            leads={leads}
            onAddListing={() => {
              resetForm();
              setShowForm(true);
              setActiveTab("listings");
            }}
            onViewLeads={() => {
              setActiveTab("leads");
              fetchLeads(agent.id);
            }}
          />
        )}

        {activeTab === "listings" && (
          <ListingsTab
            listings={listings}
            loading={loading}
            showForm={showForm}
            form={form}
            onFormChange={handleFormChange}
            selectedImages={selectedImages}
            onImagesSelect={handleAddImages}
            onImageRemove={handleRemoveImage}
            onImageSetMain={handleSetMain}
            onImageMove={handleMoveImage}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              resetForm();
            }}
            submitting={submitting}
            uploading={uploading}
            formError={formError}
            editingListing={editingListing}
            onAddNew={() => {
              resetForm();
              setShowForm(true);
            }}
            onEdit={handleEditListing}
            onDelete={handleDelete}
            onUpdateStatus={handleUpdateStatus}
          />
        )}

        {activeTab === "leads" && (
          <LeadsTab
            leads={leads}
            loading={leadsLoading}
            agentName={agent.full_name}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            onRefresh={() => fetchLeads(agent.id)}
            onLeadStatusUpdate={handleLeadStatusUpdate}
          />
        )}
      </div>
    </div>
  );
}
