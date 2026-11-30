import { useState } from 'react';
import { ExternalLink, Eye, EyeOff, Film, Globe, Pencil, Plus, Trash2 } from 'lucide-react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import type { MediaLink } from '../../types';
import { useCreateMediaLink, useDeleteMediaLink, useMediaLinks, useUpdateMediaLink } from '../../hooks/useMediaLinks';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';

const schema = z.object({
  title: z.string().trim().max(120).optional(),
  description: z.string().max(500).optional(),
  kind: z.enum(['auto', 'website', 'video']),
  platformChoice: z.string().min(1),
  customPlatform: z.string().optional(),
  categoryChoice: z.string().max(50),
  customCategory: z.string().max(50).optional(),
  url: z.string().url('Enter a valid URL').refine((value) => /^https?:\/\//i.test(value), 'Use an http or https link'),
  thumbnailUrl: z.union([z.literal(''), z.string().url('Enter a valid thumbnail URL').refine((value) => /^https?:\/\//i.test(value))]).optional(),
  displayOrder: z.coerce.number().int().min(0).max(10000),
  published: z.boolean(),
}).superRefine((values, ctx) => {
  if (values.platformChoice === 'Other / custom' && !values.customPlatform?.trim()) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['customPlatform'], message: 'Enter a platform name' });
  if (values.categoryChoice === 'Other / custom' && !values.customCategory?.trim()) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['customCategory'], message: 'Enter a category' });
});
type FormValues = z.infer<typeof schema>;
const platforms = ['Auto detect', 'Website', 'YouTube', 'Instagram', 'TikTok', 'Facebook', 'LinkedIn', 'X / Twitter', 'Vimeo', 'Other / custom'];
const categories = ['General', 'Projects', 'Articles', 'Talks', 'Interviews', 'Tutorials', 'Events', 'Other / custom'];
const inputClass = 'w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-text outline-none focus:ring-2 focus:ring-primary';

function MediaLinkForm({ item, onClose }: { item?: MediaLink | null; onClose: () => void }) {
  const create = useCreateMediaLink();
  const update = useUpdateMediaLink();
  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: item?.title ?? '', description: item?.description ?? '', kind: item?.kind ?? 'auto',
      platformChoice: item ? (platforms.includes(item.platform) ? item.platform : 'Other / custom') : 'Auto detect',
      customPlatform: item && !platforms.includes(item.platform) ? item.platform : '',
      categoryChoice: categories.includes(item?.category ?? '') ? (item?.category ?? 'General') : 'Other / custom',
      customCategory: item && !categories.includes(item.category) ? item.category : '',
      url: item?.url ?? '', thumbnailUrl: item?.thumbnailUrl ?? '',
      displayOrder: item?.displayOrder ?? 0, published: item?.published ?? true,
    },
  });
  const selectedPlatform = watch('platformChoice');
  const kind = watch('kind');
  const onSubmit = (values: FormValues) => {
    const parsedUrl = new URL(values.url);
    const host = parsedUrl.hostname.replace(/^www\./i, '');
    const hostLabel = host.split('.')[0].replace(/[-_]/g, ' ');
    const detected: Record<string, string> = {
      'youtube.com': 'YouTube', 'youtu.be': 'YouTube', 'instagram.com': 'Instagram',
      'tiktok.com': 'TikTok', 'facebook.com': 'Facebook', 'fb.watch': 'Facebook',
      'vimeo.com': 'Vimeo', 'linkedin.com': 'LinkedIn', 'x.com': 'X / Twitter', 'twitter.com': 'X / Twitter',
    };
    const resolvedPlatform = values.platformChoice === 'Auto detect'
      ? (detected[host] || hostLabel || 'Website')
      : values.platformChoice === 'Other / custom' ? values.customPlatform?.trim() : values.platformChoice;
    const isVideoLink = /youtube\.com|youtu\.be|vimeo\.com|tiktok\.com|fb\.watch/i.test(host)
      || /\/(reel|reels|shorts|video)\//i.test(parsedUrl.pathname)
      || /\.(mp4|webm|mov|m4v)(?:$|\/)/i.test(parsedUrl.pathname);
    const category = values.categoryChoice === 'Other / custom' ? values.customCategory?.trim() : values.categoryChoice;
    const data: Partial<MediaLink> = {
      ...values,
      title: values.title?.trim() || hostLabel || 'Shared link',
      kind: values.kind === 'auto' ? (isVideoLink ? 'video' : 'website') : values.kind,
      platform: resolvedPlatform,
      category,
    };
    delete (data as Partial<FormValues>).platformChoice;
    delete (data as Partial<FormValues>).customPlatform;
    delete (data as Partial<FormValues>).categoryChoice;
    delete (data as Partial<FormValues>).customCategory;
    if (item?._id) update.mutate({ id: item._id, data }, { onSuccess: onClose });
    else create.mutate({ data }, { onSuccess: onClose });
  };
  const fieldError = (name: keyof FormValues) => errors[name]?.message && <p className="mt-1 text-xs text-error">{errors[name]?.message}</p>;
  return <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
    <p className="rounded-xl border border-primary/15 bg-primary/5 px-3.5 py-3 text-sm text-muted">Quick add: paste a website or social video URL below and press Add. The title and platform will be filled from the link automatically.</p>
    <div><label className="mb-1 block text-sm font-semibold text-text">Content type</label><select {...register('kind')} className={inputClass}><option value="auto">Auto detect</option><option value="website">Website / important link</option><option value="video">Video</option></select></div>
    <div><label className="mb-1 block text-sm font-semibold text-text">Title (optional)</label><input {...register('title')} className={inputClass} placeholder={kind === 'video' ? 'Auto: title from link' : 'Auto: website name'} />{fieldError('title')}</div>
    <div><label className="mb-1 block text-sm font-semibold text-text">Platform</label><select {...register('platformChoice')} className={inputClass}>{platforms.map((p) => <option key={p}>{p}</option>)}</select></div>
    {selectedPlatform === 'Other / custom' && <div><label className="mb-1 block text-sm font-semibold text-text">Custom platform *</label><input {...register('customPlatform')} required className={inputClass} placeholder="e.g. Medium, personal website" /></div>}
    <div><label className="mb-1 block text-sm font-semibold text-text">Related category (optional)</label><select {...register('categoryChoice')} className={inputClass}>{categories.map((c) => <option key={c}>{c}</option>)}</select>{watch('categoryChoice') === 'Other / custom' && <><input {...register('customCategory')} className={`${inputClass} mt-2`} placeholder="Enter custom category" />{fieldError('customCategory')}</>}</div>
    <div><label className="mb-1 block text-sm font-semibold text-text">Website or video URL *</label><input type="url" {...register('url')} className={inputClass} placeholder="https://..." />{fieldError('url')}</div>
    <div><label className="mb-1 block text-sm font-semibold text-text">Thumbnail image URL (optional)</label><input type="url" {...register('thumbnailUrl')} className={inputClass} placeholder="https://..." />{fieldError('thumbnailUrl')}</div>
    <div><label className="mb-1 block text-sm font-semibold text-text">Description</label><textarea {...register('description')} rows={3} className={inputClass} placeholder="A short note for visitors" /></div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><div><label className="mb-1 block text-sm font-semibold text-text">Display order</label><input type="number" {...register('displayOrder')} className={inputClass} min={0} /></div><label className="flex items-center gap-2 self-end pb-2 text-sm font-medium text-text"><input type="checkbox" {...register('published')} className="h-4 w-4 accent-primary" /> Show on portfolio</label></div>
    <div className="flex justify-end gap-3 pt-2"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" loading={create.isPending || update.isPending}>{item?._id ? 'Save changes' : 'Add link'}</Button></div>
  </form>;
}

export default function MediaLinksAdminPage() {
  const { data, isLoading, isError, refetch, isFetching } = useMediaLinks();
  const remove = useDeleteMediaLink();
  const update = useUpdateMediaLink();
  const [editItem, setEditItem] = useState<MediaLink | null | undefined>(undefined);
  const [deleteItem, setDeleteItem] = useState<MediaLink | null>(null);
  const items = data?.data ?? [];
  return <div className="space-y-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h1 className="text-2xl font-extrabold text-text">Links & Videos</h1><p className="mt-1 text-sm text-muted">Manage important websites and videos shown on your portfolio.</p></div><Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditItem(null)}>Add link or video</Button></div>
    {isError && <div className="rounded-2xl border border-error/30 bg-error/5 p-4 text-sm text-text">Could not load links and videos. <button onClick={() => refetch()} className="ml-2 font-bold text-primary">Try again</button></div>}
    {isLoading ? <div className="grid gap-3 md:grid-cols-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}</div> : items.length === 0 ? <EmptyState title="No links or videos yet" action={{ label: 'Add your first link', onClick: () => setEditItem(null) }} /> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{items.map((item) => { const Icon = item.kind === 'video' ? Film : Globe; return <article key={item._id} className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"><div className="flex gap-3 p-4"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="h-5 w-5" /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="truncate font-bold text-text">{item.title}</h2><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${item.published ? 'bg-success/10 text-success' : 'bg-muted/15 text-muted'}`}>{item.published ? 'Visible' : 'Hidden'}</span></div><p className="mt-1 text-xs text-muted">{item.platform} · {item.category} · {item.kind}</p>{item.description && <p className="mt-2 line-clamp-2 text-sm text-muted">{item.description}</p>}<a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex max-w-full items-center gap-1 truncate text-xs font-semibold text-primary">Open link <ExternalLink className="h-3 w-3 shrink-0" /></a></div></div><div className="flex flex-wrap gap-2 border-t border-border/70 p-3"><Button size="sm" variant="secondary" icon={item.published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />} loading={isFetching && update.isPending} onClick={() => update.mutate({ id: item._id, data: { published: !item.published } })}>{item.published ? 'Hide' : 'Show'}</Button><Button size="sm" variant="secondary" icon={<Pencil className="h-3.5 w-3.5" />} onClick={() => setEditItem(item)}>Edit</Button><Button size="sm" variant="danger" icon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => setDeleteItem(item)}>Delete</Button></div></article>; })}</div>}
    <Modal open={editItem !== undefined} onClose={() => setEditItem(undefined)} title={editItem?._id ? 'Edit link or video' : 'Add link or video'} size="lg"><MediaLinkForm item={editItem} onClose={() => setEditItem(undefined)} /></Modal>
    <ConfirmDialog open={!!deleteItem} onClose={() => setDeleteItem(null)} onConfirm={() => deleteItem && remove.mutate(deleteItem._id, { onSuccess: () => setDeleteItem(null) })} loading={remove.isPending} title="Delete this item?" description={`“${deleteItem?.title ?? ''}” will be permanently removed.`} />
  </div>;
}
