import { useEffect } from "react";
import { Button, Form, Input, Modal } from "antd";
import { LockOutlined, MailOutlined, UserOutlined } from "@ant-design/icons";
import type { StoreOwner, StoreOwnerFormValues } from "../user.types";

interface Props {
  open: boolean;
  loading: boolean;
  editingOwner: StoreOwner | null;
  onCancel: () => void;
  onSubmit: (data: StoreOwnerFormValues) => Promise<void>;
}

export default function StoreOwnerForm({ open, loading, editingOwner, onCancel, onSubmit }: Props) {
  const [form] = Form.useForm<StoreOwnerFormValues>();

  useEffect(() => {
    if (!open) return;
    if (editingOwner) {
      form.setFieldsValue({ name: editingOwner.name, email: editingOwner.email });
    } else {
      form.resetFields();
    }
  }, [open, editingOwner, form]);

  const handleSubmit = async (values: StoreOwnerFormValues) => {
    try {
      await onSubmit(values);
      form.resetFields();
    } catch {
      // Keep the entered values so the user can correct or retry.
    }
  };

  return (
    <Modal
      title={<div className="modal-title-block"><span className="modal-title-icon"><UserOutlined /></span><span><strong>{editingOwner ? "Edit store owner" : "Add a store owner"}</strong><small>{editingOwner ? "Update the store owner's account details." : "Create an account for a store operator."}</small></span></div>}
      open={open}
      onCancel={onCancel}
      footer={null}
      destroyOnHidden
      centered
      width={520}
      className="grocery-modal"
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit} requiredMark={false} className="owner-form">
        <Form.Item label="Full name" name="name" rules={[{ required: true, message: "Please enter a name" }, { min: 2, message: "Name must have at least 2 characters" }]}>
          <Input size="large" prefix={<UserOutlined />} placeholder="Enter full name" />
        </Form.Item>
        <Form.Item label="Email address" name="email" rules={[{ required: true, message: "Please enter an email" }, { type: "email", message: "Enter a valid email address" }]}>
          <Input size="large" prefix={<MailOutlined />} placeholder="name@example.com" />
        </Form.Item>
        {!editingOwner && (
          <Form.Item label="Temporary password" name="password" rules={[{ required: true, message: "Please create a password" }, { min: 8, message: "Minimum 8 characters" }]}>
            <Input.Password size="large" prefix={<LockOutlined />} placeholder="At least 8 characters" />
          </Form.Item>
        )}
        {!editingOwner && <div className="modal-form-note">The store owner can use these credentials to sign in and access assigned stores.</div>}
        <div className="modal-actions">
          <Button size="large" onClick={onCancel}>Cancel</Button>
          <Button type="primary" htmlType="submit" size="large" loading={loading} className="app-primary-button">{editingOwner ? "Save changes" : "Create account"}</Button>
        </div>
      </Form>
    </Modal>
  );
}
