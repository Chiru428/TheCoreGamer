'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import useSWR from 'swr';
import {
  fetchUserProfile, updateUserProfile, uploadImage,
} from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import Button from '@/components/ui/Button';
import ProfileOverview from '@/components/settings/ProfileOverview';
import PageHeader from '@/components/settings/PageHeader';
import { cn } from '@/lib/utils';
import { Camera, Upload, Globe, Lock, User as UserIcon } from 'lucide-react';

const profileSchema = z.object({
  displayName: z.string().min(1, 'Display name is required'),
  username: z.string().min(3, 'Min 3 characters').regex(/^[a-zA-Z0-9_-]+$/, 'Letters, numbers, hyphens only'),
  avatarUrl: z.string().optional(),
  bio: z.string().max(500).optional(),
  authorBio: z.string().max(1000).optional(),
  expertise: z.string().optional(),
  yearsExperience: z.union([z.number(), z.string()]).optional().transform(val => val === '' || val === undefined ? null : Number(val)),
});



export default function AccountSettingsPage() {
  const { user, setUser, isAuthenticated, isLoading } = useAuthStore();
  const { addToast } = useUIStore();
  const router = useRouter();
  const { update: updateSession } = useSession();

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/auth/login?callbackUrl=/settings/profile');
    }
  }, [isLoading, isAuthenticated, router]);

  const { data: profile, mutate: mutateProfile, isLoading: isProfileLoading } = useSWR(
    isAuthenticated ? 'profile' : null,
    () => fetchUserProfile().then((r) => r.data)
  );

  const { register, handleSubmit, setError, setValue, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(profileSchema),
    values: profile ? {
      displayName: profile.displayName,
      username: profile.username,
      avatarUrl: profile.avatarUrl || '',
      bio: profile.bio || '',
      authorBio: profile.authorBio || '',
      expertise: profile.expertise ? profile.expertise.join(', ') : '',
      yearsExperience: profile.yearsExperience ?? '',
    } : undefined,
  });

  const currentAvatarUrl = watch('avatarUrl');
  const isStaffUser = ['ADMIN', 'EDITOR', 'AUTHOR'].includes(user?.role || '');
  const latestVisibilityRef = useRef<'PUBLIC' | 'PRIVATE' | null>(null);

  const handleVisibilityChange = async (value: 'PUBLIC' | 'PRIVATE') => {
    if (!profile || profile.profileVisibility === value) return;
    latestVisibilityRef.current = value;
    const previous = profile;
    mutateProfile({ ...profile, profileVisibility: value }, { revalidate: false });
    const res = await updateUserProfile({ profileVisibility: value });
    if (latestVisibilityRef.current !== value) return;
    if (res.success && res.data) {
      mutateProfile(res.data, { revalidate: false });
    } else {
      mutateProfile(previous, { revalidate: false });
      addToast({ type: 'error', message: res.error || 'Failed to update privacy setting' });
    }
  };

  const usernameCooldownUntil = profile?.usernameCooldownUntil
    ? new Date(profile.usernameCooldownUntil)
    : null;
  const usernameLocked = !!usernameCooldownUntil && usernameCooldownUntil > new Date();

  if (!isAuthenticated || !user) return null;

  const onSubmitProfile = async (data: any) => {
    const payload = { ...data };
    if (typeof payload.expertise === 'string') {
      payload.expertise = payload.expertise.split(',').map((s: string) => s.trim()).filter(Boolean);
    }
    const res = await updateUserProfile(payload);
    if (res.success && res.data) {
      mutateProfile();
      await updateSession({ avatarUrl: res.data.avatarUrl, displayName: res.data.displayName, username: res.data.username });
      setUser(res.data as any);
      addToast({ type: 'success', message: 'Profile updated' });
      setIsEditingProfile(false);
    } else {
      if ((res as { nextAllowedAt?: string }).nextAllowedAt) {
        setError('username', { type: 'server', message: res.error });
        mutateProfile();
      } else if (res.fieldErrors) {
        Object.entries(res.fieldErrors).forEach(([field, messages]) => {
          setError(field as any, { type: 'server', message: messages[0] });
        });
      } else {
        addToast({ type: 'error', message: res.error || 'Failed to update profile' });
      }
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    const res = await uploadImage(file);
    setUploadingAvatar(false);
    if (res.success && res.data?.url) {
      setValue('avatarUrl', res.data.url, { shouldDirty: true });
      addToast({ type: 'success', message: 'Image uploaded' });
    } else {
      addToast({ type: 'error', message: res.error || 'Upload failed' });
    }
  };

  const publicUsername = profile?.username ?? user?.username ?? '';

  // Shared classes
  const inputCls = 'w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/8 focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/40 text-black dark:text-white rounded-xl pl-4 pr-4 py-3 text-[15px] outline-none transition-all placeholder:text-gray-400 dark:placeholder:text-[#555]';
  const rowCls = 'flex items-center gap-4 px-5 py-4 border-b border-border dark:border-white/[0.07] last:border-0 transition-colors';

  // ── Loading skeleton ──────────────────────────────────────────────
  if (isProfileLoading) {
    return (
      <div className="space-y-8 w-full">
        <div className="h-52 md:h-64 rounded-xl shimmer" />
        <div className="h-52 rounded-xl shimmer" />
      </div>
    );
  }

  // ── Main render ───────────────────────────────────────────────────
  return (
    <div className="space-y-10 w-full" style={{ fontFamily: "'Gibson', sans-serif" }}>

      {isEditingProfile && (
        <PageHeader icon={UserIcon} title="Edit Profile" description="Manage your personal information and public presence." />
      )}

      {/* ── VIEW MODE ── */}
      {!isEditingProfile ? (
        profile && (
        <ProfileOverview
          profile={profile}
          onEdit={() => setIsEditingProfile(true)}
          onViewPublic={() => router.push(`/users/${publicUsername}`)}
          headerAction={
            // Staff profiles are always public, so only regular users get the switch.
            isStaffUser ? undefined : (
              <div role="group" aria-label="Profile visibility" className="inline-flex gap-1 p-1 rounded-full bg-black/5 dark:bg-white/5">
                {(['PUBLIC', 'PRIVATE'] as const).map((option) => {
                  const isActive = (profile.profileVisibility || 'PUBLIC') === option;
                  const Icon = option === 'PUBLIC' ? Globe : Lock;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={isActive}
                      title={option === 'PUBLIC' ? 'Anyone can see your profile' : 'Only you can see your profile'}
                      onClick={() => handleVisibilityChange(option)}
                      className={cn(
                        'inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-[13px] font-semibold transition-colors',
                        isActive ? 'bg-accent text-white' : 'text-text-muted hover:text-accent hover:bg-accent/10'
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {option === 'PUBLIC' ? 'Public' : 'Private'}
                    </button>
                  );
                })}
              </div>
            )
          }
        >
          {profile.expertise && profile.expertise.length > 0 && (
            <div className="rounded-2xl border border-border bg-white dark:bg-bg-surface px-5 py-4">
              <p className="text-[15px] font-medium text-text-primary mb-1.5">Expertise</p>
              <div className="flex flex-wrap gap-1.5">
                {profile.expertise.map((tag) => (
                  <span key={tag} className="text-[12px] px-2.5 py-0.5 rounded-full border border-border dark:border-white/12 dark:bg-white/5 text-text-primary font-medium">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </ProfileOverview>
        )
      ) : (

        // ── EDIT MODE ──
        <form onSubmit={handleSubmit(onSubmitProfile as never)} className="space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
          
          <div className="rounded-2xl border border-border bg-white dark:bg-bg-surface p-5 sm:p-6 space-y-6">
            {/* Avatar upload zone */}
            <div
              className="flex flex-col items-center gap-3 p-6 rounded-xl border-2 border-dashed border-border dark:border-white/12 dark:bg-white/2 cursor-pointer hover:border-blue-500/50 hover:dark:bg-white/4 transition-all group"
              onClick={() => avatarInputRef.current?.click()}
            >
              <div className="relative">
                <div
                  className="w-20 h-20 rounded-full overflow-hidden border-2 border-white/12 group-hover:border-blue-500/50 transition-colors"
                  style={{ boxShadow: '0 0 16px rgba(29,132,245,0.15)' }}
                >
                  {currentAvatarUrl ? (
                    <img src={currentAvatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-blue-500 to-indigo-600 text-white font-bold text-2xl">
                      {profile?.displayName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  {uploadingAvatar ? <Upload className="w-5 h-5 text-white animate-pulse" /> : <Camera className="w-5 h-5 text-white" />}
                </div>
              </div>
              <div className="text-center">
                <p className="text-[13px] font-semibold text-text-primary">
                  {uploadingAvatar ? 'Uploading…' : 'Click to change photo'}
                </p>
                <p className="text-[12px] text-text-muted mt-0.5">JPG, PNG or GIF · Max 5 MB</p>
              </div>
              <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
            </div>

            {/* Display Name + Username — 2 col */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[14px] font-medium text-text-primary mb-1.5 block">Display Name</label>
                <input {...register('displayName')} className={inputCls} placeholder="Your name" />
                {errors.displayName && <p className="text-xs text-danger mt-1">{errors.displayName.message as string}</p>}
              </div>
              <div>
                <label className="text-[14px] font-medium text-text-primary mb-1.5 block">Username</label>
                <input {...register('username')} disabled={usernameLocked} className={`${inputCls} disabled:opacity-50 disabled:cursor-not-allowed`} placeholder="username" />
                {usernameLocked && usernameCooldownUntil && (
                  <p className="text-xs text-text-muted mt-1">
                    Can change again on {usernameCooldownUntil.toLocaleDateString([], { year: 'numeric', month: 'long', day: 'numeric' })}.
                  </p>
                )}
                {errors.username && <p className="text-xs text-danger mt-1">{errors.username.message as string}</p>}
              </div>
            </div>

            {/* Author-only fields */}
            {isStaffUser && (
              <div className="pt-4 mt-2 border-t border-border dark:border-white/8 space-y-4">
                <div>
                  <h4 className="text-[15px] font-bold text-[#3b9cfb]">Author Profile</h4>
                  <p className="text-[13px] text-text-muted mt-0.5">These fields appear on your public author page.</p>
                </div>

                <div>
                  <label className="text-[14px] font-medium text-text-primary mb-1.5 block">Headline</label>
                  <input {...register('bio')} maxLength={120} placeholder="e.g. Full Stack Developer | Gaming Enthusiast" className={inputCls} />
                  <p className="text-[12px] text-text-muted mt-1">Shown under your name</p>
                  {errors.bio && <p className="text-xs text-danger mt-1">{errors.bio.message as string}</p>}
                </div>

                <div>
                  <label className="text-[14px] font-medium text-text-primary mb-1.5 block">Author Bio</label>
                  <textarea {...register('authorBio')} rows={4} placeholder="Expanded bio for your author page…" className={`${inputCls} resize-y`} />
                  {errors.authorBio && <p className="text-xs text-danger mt-1">{errors.authorBio.message as string}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[14px] font-medium text-text-primary mb-1.5 block">Expertise Tags</label>
                    <input {...register('expertise')} placeholder="e.g. RPGs, Hardware, Indie" className={inputCls} />
                    <p className="text-[12px] text-text-muted mt-1">Comma separated</p>
                    {errors.expertise && <p className="text-xs text-danger mt-1">{errors.expertise.message as string}</p>}
                  </div>
                  <div>
                    <label className="text-[14px] font-medium text-text-primary mb-1.5 block">Years of Experience</label>
                    <input type="number" {...register('yearsExperience')} className={inputCls} />
                    {errors.yearsExperience && <p className="text-xs text-danger mt-1">{errors.yearsExperience.message as string}</p>}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button type="submit" variant="auth" loading={isSubmitting}>Save Changes</Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsEditingProfile(false);
                setValue('displayName', profile?.displayName || '');
                setValue('username', profile?.username || '');
                setValue('avatarUrl', profile?.avatarUrl || '');
                setValue('bio', profile?.bio || '');
                setValue('authorBio', profile?.authorBio || '');
                setValue('expertise', profile?.expertise ? profile.expertise.join(', ') : '');
                setValue('yearsExperience', profile?.yearsExperience ?? '');
              }}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

    </div>
  );
}
