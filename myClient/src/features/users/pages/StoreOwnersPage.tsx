import { useCallback, useEffect, useMemo, useState } from "react";
import { App as AntApp, Button, Input, Select } from "antd";
import { PlusOutlined, SearchOutlined, TeamOutlined } from "@ant-design/icons";
import PageHeader from "../../../components/common/PageHeader";
import { usersApi } from "../users.api";
import StoreOwnerForm from "../components/StoreOwnerForm";
import StoreOwnerTable from "../components/StoreOwnerTable";
import { apiError } from "../../../api/data.api";
import type { StoreOwner, StoreOwnerFormValues } from "../user.types";

type StatusFilter = "all" | "active" | "inactive";

export default function StoreOwnersPage() {
  const { message } = AntApp.useApp();
  const [owners, setOwners] = useState<StoreOwner[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingOwner, setEditingOwner] = useState<StoreOwner | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const loadOwners = useCallback(async () => {
    try {
      const data = await usersApi.getStoreOwners();
      setOwners(data);
    } catch (error) {
      message.error(apiError(error));
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    let active = true;
    usersApi
      .getStoreOwners()
      .then((data) => {
        if (active) setOwners(data);
      })
      .catch((error: unknown) => {
        if (active) message.error(apiError(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [message]);

  const visibleOwners = useMemo(() => {
    const query = search.trim().toLowerCase();
    return owners.filter((owner) => {
      const matchesSearch = !query || owner.name.toLowerCase().includes(query) || owner.email.toLowerCase().includes(query);
      const matchesStatus = statusFilter === "all" || (statusFilter === "active" ? owner.isActive : !owner.isActive);
      return matchesSearch && matchesStatus;
    });
  }, [owners, search, statusFilter]);

  const saveOwner = async (values: StoreOwnerFormValues) => {
    setSaving(true);
    try {
      if (editingOwner) {
        await usersApi.updateStoreOwner(editingOwner.id, {
          name: values.name,
          email: values.email,
        });
        message.success("Store Owner updated successfully.");
      } else if (values.password) {
        await usersApi.createStoreOwner({
          name: values.name,
          email: values.email,
          password: values.password,
        });
        message.success("Store Owner created successfully.");
      } else {
        message.error("A temporary password is required to create an account.");
        return;
      }
      setFormOpen(false);
      setEditingOwner(null);
      setLoading(true);
      await loadOwners();
    } catch (error) {
      message.error(apiError(error));
      throw error;
    } finally {
      setSaving(false);
    }
  };

  const changeOwnerStatus = async (owner: StoreOwner, isActive: boolean) => {
    await usersApi.setStoreOwnerActive(owner.id, isActive);
    setOwners(await usersApi.getStoreOwners());
  };

  const openForm = (owner?: StoreOwner) => {
    setEditingOwner(owner ?? null);
    setFormOpen(true);
  };

  const activeCount = owners.filter((owner) => owner.isActive).length;
  const inactiveCount = owners.length - activeCount;

  return (
    <div className="store-owners-page">
      <PageHeader
        eyebrow="PEOPLE & ACCESS"
        title="Store Owners"
        description="Create and manage the people who operate your stores."
        action={
        <Button type="primary" icon={<PlusOutlined />} size="large" className="app-primary-button" onClick={() => openForm()}>
            Add Store Owner
          </Button>
        }
      />

      <section className="owner-summary-grid">
        <div className="owner-summary-card"><span className="owner-summary-icon"><TeamOutlined /></span><div><span>Total store owners</span><strong>{owners.length}</strong></div></div>
        <div className="owner-summary-card"><span className="owner-summary-icon summary-green"><span className="status-indicator active" /></span><div><span>Active accounts</span><strong>{activeCount}</strong></div></div>
        <div className="owner-summary-card"><span className="owner-summary-icon summary-muted"><span className="status-indicator inactive" /></span><div><span>Inactive accounts</span><strong>{inactiveCount}</strong></div></div>
      </section>

      <section className="surface-card owner-table-card">
        <div className="table-card-heading">
          <div>
            <h2>All store owners</h2>
            <p>Review account details and current access status.</p>
          </div>
          <span className="table-count-pill">{visibleOwners.length} shown</span>
        </div>
        <div className="owner-table-toolbar">
          <Input
            allowClear
            size="large"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            prefix={<SearchOutlined />}
            placeholder="Search by name or email"
            className="owner-search-input"
          />
          <Select<StatusFilter>
            size="large"
            value={statusFilter}
            onChange={setStatusFilter}
            className="owner-status-select"
            options={[
              { value: "all", label: "All accounts" },
              { value: "active", label: "Active only" },
              { value: "inactive", label: "Inactive only" },
            ]}
          />
        </div>
        <StoreOwnerTable
          data={visibleOwners}
          loading={loading}
          onEdit={openForm}
          onStatusChange={changeOwnerStatus}
        />
      </section>

      <StoreOwnerForm
        open={formOpen}
        loading={saving}
        editingOwner={editingOwner}
        onCancel={() => setFormOpen(false)}
        onSubmit={saveOwner}
      />
    </div>
  );
}
