import { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Mail, Lock, Tags, PiggyBank, ChevronRight, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const menus = [
  { key: 'name', icon: User, title: 'Nama', desc: 'Ubah nama tampilan kamu' },
  { key: 'email', icon: Mail, title: 'Email', desc: 'Ubah alamat email untuk login' },
  { key: 'password', icon: Lock, title: 'Password', desc: 'Ganti password akun kamu' },
];

function Field({ label, error, ...props }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <input
        {...props}
        className="w-full rounded-xl border bg-surface px-3 py-2.5 outline-none focus:ring-2 focus:ring-brand-500"
      />
      {error && <p className="mt-1 text-sm text-loss">{error}</p>}
    </div>
  );
}

function SubmitButton({ saving, children }) {
  return (
    <button
      type="submit"
      disabled={saving}
      className="w-full rounded-xl bg-brand-600 py-2.5 font-medium text-white shadow-lg shadow-brand-500/30 hover:bg-brand-500 disabled:opacity-60"
    >
      {saving ? 'Menyimpan...' : children}
    </button>
  );
}

function ProfileForm({ field }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || '{}'));
  const [value, setValue] = useState(user[field] || '');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors({});
    setSaving(true);
    try {
      const res = await api.put('/user', {
        name: user.name,
        email: user.email,
        [field]: value,
      });
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      toast.success(res.data.message);
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors) setErrors(apiErrors);
      else toast.error('Terjadi kesalahan, coba lagi');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field
        label={field === 'name' ? 'Nama baru' : 'Email baru'}
        type={field === 'email' ? 'email' : 'text'}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        error={errors[field]?.[0]}
        required
      />
      <SubmitButton saving={saving}>Simpan</SubmitButton>
    </form>
  );
}

function PasswordForm() {
  const empty = { current_password: '', password: '', password_confirmation: '' };
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors({});
    setSaving(true);
    try {
      const res = await api.put('/user/password', form);
      toast.success(res.data.message);
      setForm(empty);
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors) setErrors(apiErrors);
      else toast.error('Terjadi kesalahan, coba lagi');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field
        label="Password lama"
        type="password"
        value={form.current_password}
        onChange={set('current_password')}
        error={errors.current_password?.[0]}
        required
      />
      <Field
        label="Password baru (minimal 8 karakter)"
        type="password"
        value={form.password}
        onChange={set('password')}
        error={errors.password?.[0]}
        required
      />
      <Field
        label="Ulangi password baru"
        type="password"
        value={form.password_confirmation}
        onChange={set('password_confirmation')}
        required
      />
      <SubmitButton saving={saving}>Ganti Password</SubmitButton>
    </form>
  );
}

export default function Settings() {
  const [active, setActive] = useState(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const current = menus.find((m) => m.key === active);

  if (current) {
    return (
      <div className="mx-auto max-w-lg">
        <button
          onClick={() => setActive(null)}
          className="mb-4 flex items-center gap-2 text-sm text-muted hover:text-ink"
        >
          <ArrowLeft size={18} /> Kembali
        </button>
        <h1 className="text-2xl font-bold">{current.title}</h1>
        <p className="mb-5 text-sm text-muted">{current.desc}</p>
        <div className="rounded-2xl border bg-surface p-5">
          {active === 'password' ? <PasswordForm /> : <ProfileForm field={active} />}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-bold">Settings</h1>
      <p className="mb-5 text-sm text-muted">Atur profil dan keamanan akun kamu.</p>

      <div className="mb-5 flex items-center gap-4 rounded-2xl border bg-surface p-5">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-xl font-bold text-brand-700">
          {(user.name || '?').charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="truncate text-sm text-muted">{user.email}</p>
        </div>
      </div>

      <div className="divide-y overflow-hidden rounded-2xl border bg-surface">
        {menus.map(({ key, icon: Icon, title, desc }) => (
          <button
            key={key}
            onClick={() => setActive(key)}
            className="flex w-full items-center gap-4 p-4 text-left hover:bg-soft"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <Icon size={20} />
            </span>
            <span className="flex-1">
              <span className="block font-medium">{title}</span>
              <span className="block text-sm text-muted">{desc}</span>
            </span>
            <ChevronRight size={18} className="text-muted" />
          </button>
        ))}
      </div>

      <Link
        to="/goals"
        className="mt-3 flex items-center gap-4 rounded-2xl border bg-surface p-4 hover:bg-soft"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <PiggyBank size={20} />
        </span>
        <span className="flex-1">
          <span className="block font-medium">Goals</span>
          <span className="block text-sm text-muted">Nabung untuk hal yang kamu inginkan</span>
        </span>
        <ChevronRight size={18} className="text-muted" />
      </Link>
      
      <Link
        to="/categories"
        className="mt-3 flex items-center gap-4 rounded-2xl border bg-surface p-4 hover:bg-soft"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <Tags size={20} />
        </span>
        <span className="flex-1">
          <span className="block font-medium">Kategori</span>
          <span className="block text-sm text-muted">Kelola kategori pemasukan dan pengeluaran</span>
        </span>
        <ChevronRight size={18} className="text-muted" />
      </Link>
    </div>
  );
}