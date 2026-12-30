"use client";

import { useState, useEffect } from "react";
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Phone,
  MapPinned,
  Loader,
} from "lucide-react";

const addressFields = [
  {
    name: "address1",
    label: "Address Line 1",
    type: "text",
    required: true,
    autoComplete: "address-line1",
  },
  {
    name: "address2",
    label: "Address Line 2",
    type: "text",
    autoComplete: "address-line2",
  },
  {
    name: "city",
    label: "City",
    type: "text",
    required: true,
    autoComplete: "address-level2",
  },
  { name: "district", label: "District", type: "text", required: true },
  {
    name: "state",
    label: "State",
    type: "text",
    required: true,
    autoComplete: "address-level1",
  },
  {
    name: "pin",
    label: "PIN Code",
    type: "text",
    required: true,
    inputMode: "numeric",
    pattern: "[1-9][0-9]{5}",
    maxLength: 6,
    title: "Enter a 6-digit PIN code",
    autoComplete: "postal-code",
  },
  {
    name: "contactNumber",
    label: "Contact Number",
    type: "tel",
    required: true,
    inputMode: "numeric",
    pattern: "[6-9][0-9]{9}",
    maxLength: 10,
    title: "Enter a 10-digit mobile number",
    autoComplete: "tel-national",
  },
];

function getFormValues(address = {}) {
  return Object.fromEntries(
    addressFields.map(function (field) {
      return [field.name, address[field.name] ?? ""];
    }),
  );
}

function validate(data) {
  const errors = {};

  addressFields.forEach(function ({ name, label, required, pattern, title }) {
    const value = data[name].trim();

    if (required && !value) {
      errors[name] = `Please enter your ${label}`;
    } else if (
      value &&
      pattern &&
      !new RegExp(`^(?:${pattern})$`).test(value)
    ) {
      errors[name] = title;
    }
  });

  return errors;
}

async function getAddresses() {
  const res = await fetch("/api/address");
  const result = await res.json();
  if (!res.ok) throw new Error(result.message);
  return result.data;
}

async function saveAddress(values, id) {
  const res = await fetch("/api/address", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...values, id }),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.message);
  return result.data;
}

async function deleteAddress(id) {
  const res = await fetch("/api/address", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.message);
}

export default function AddressSection() {
  const [addresses, setAddresses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(getFormValues);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState("");

  useEffect(function () {
    async function loadAddresses() {
      try {
        setAddresses(await getAddresses());
      } catch (error) {
        setApiError(error.message);
      } finally {
        setLoading(false);
      }
    }

    loadAddresses();
  }, []);

  function openForm(address) {
    setFormData(getFormValues(address));
    setEditingId(address?.id ?? null);
    setErrors({});
    setApiError("");
    setShowForm(true);
  }

  function closeForm() {
    setFormData(getFormValues());
    setEditingId(null);
    setErrors({});
    setShowForm(false);
  }

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData(function (prev) {
      return { ...prev, [name]: value };
    });
    setErrors(function (prev) {
      return { ...prev, [name]: "" };
    });
  }

  async function handleSave(e) {
    e.preventDefault();

    const newErrors = validate(formData);
    setErrors(newErrors);

    const firstInvalid = Object.keys(newErrors)[0];
    if (firstInvalid) {
      e.currentTarget.elements[firstInvalid].focus();
      return;
    }

    setSaving(true);
    setApiError("");

    try {
      const saved = await saveAddress(formData, editingId);

      setAddresses(function (prev) {
        if (editingId) {
          return prev.map(function (item) {
            return item.id === editingId ? saved : item;
          });
        }
        return [...prev, saved];
      });

      closeForm();
    } catch (error) {
      setApiError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setApiError("");

    try {
      await deleteAddress(id);

      setAddresses(function (prev) {
        return prev.filter(function (item) {
          return item.id !== id;
        });
      });

      if (id === editingId) closeForm();
    } catch (error) {
      setApiError(error.message);
    }
  }

  return (
    <section className="card bg-base-100 border border-base-300 shadow-sm">
      <div className="card-body gap-5 px-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="card-title">
            <MapPin size={20} />
            My Addresses
          </h2>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={saving}
            onClick={function () {
              openForm();
            }}
          >
            <Plus size={16} />
            Add Address
          </button>
        </div>

        {apiError && (
          <p role="alert" className="text-error text-sm">
            {apiError}
          </p>
        )}
        
        {loading && <Loader className="animate-spin mx-auto my-5" />}

        {showForm && (
          <form
            noValidate
            onSubmit={handleSave}
            className="space-y-4 border border-base-300 rounded-xl p-4"
          >
            <h3 className="font-semibold">
              {editingId ? "Edit Address" : "New Address"}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {addressFields.map(function ({ label, ...field }) {
                const error = errors[field.name];

                return (
                  <label
                    key={field.name}
                    className="form-control w-full flex flex-col gap-0.5"
                  >
                    <span className="label-text">{label}</span>
                    <input
                      {...field}
                      value={formData[field.name]}
                      onChange={handleChange}
                      aria-invalid={Boolean(error)}
                      className={`input input-bordered w-full ${error ? "input-error" : ""}`}
                    />
                    {error && (
                      <span className="text-error text-xs">{error}</span>
                    )}
                  </label>
                );
              })}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={saving}
                onClick={closeForm}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={saving || loading}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Address"
                    : "Save Address"}
              </button>
            </div>
          </form>
        )}

        {!loading && !apiError && addresses.length === 0 && !showForm && (
          <div className="text-center py-8 text-base-content/50">
            <MapPinned size={36} className="mx-auto mb-2 opacity-50" />
            <p className="font-medium">No addresses added yet</p>
            <p className="text-sm">Add an address for a faster checkout.</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses
            .filter(function (address) {
              return address.id !== editingId;
            })
            .map(function (address) {
              return (
                <div
                  key={address.id}
                  className="border border-base-300 rounded-xl p-4 space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 font-semibold">
                      <MapPin size={17} />
                      Delivery Address
                    </div>

                    <div className="flex gap-1">
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs btn-square"
                        aria-label="Edit address"
                        disabled={saving}
                        onClick={function () {
                          openForm(address);
                        }}
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs btn-square text-error"
                        aria-label="Delete address"
                        disabled={saving}
                        onClick={function () {
                          handleDelete(address.id);
                        }}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="text-sm text-base-content/70 space-y-1">
                    <p>{address.address1}</p>
                    {address.address2 && <p>{address.address2}</p>}
                    <p>
                      {address.city}, {address.district}
                    </p>
                    <p>
                      {address.state} - {address.pin}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-sm border-t border-base-300 pt-3">
                    <Phone size={15} />
                    {address.contactNumber}
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </section>
  );
}
