import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { mediaLinksApi } from '../api/mediaLinks.api';
import { getErrorMessage } from '../api/client';
import type { MediaLink } from '../types';

export const MEDIA_LINKS_KEY = 'media-links';
const getMediaLinksQueryKey = (adminView: boolean) => [MEDIA_LINKS_KEY, adminView ? 'admin' : 'public'] as const;
export const useMediaLinks = () => {
  const adminView = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');
  return useQuery({
    queryKey: getMediaLinksQueryKey(adminView),
    queryFn: mediaLinksApi.getAll,
    // A visitor may leave the portfolio open in one tab while hiding an item in admin in another.
    // Always recheck this small collection on navigation/focus so the public page cannot stay stale.
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });
};

function useSaveMediaLink(isCreate: boolean) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: Partial<MediaLink> }) => id ? mediaLinksApi.update(id, data) : mediaLinksApi.create(data),
    onMutate: async ({ id, data }) => {
      if (!id) return;
      const adminKey = getMediaLinksQueryKey(true);
      await qc.cancelQueries({ queryKey: adminKey });
      const previous = qc.getQueryData(adminKey);
      qc.setQueryData(adminKey, (current: any) => current?.data
        ? { ...current, data: current.data.map((item: MediaLink) => item._id === id ? { ...item, ...data } : item) }
        : current);
      return { previous, adminKey };
    },
    onSuccess: () => { toast.success(isCreate ? 'Link or video added' : 'Link or video updated'); },
    onError: (error) => toast.error(getErrorMessage(error)),
    onSettled: (_data, _error, _variables, context) => {
      if (_error && context?.adminKey) qc.setQueryData(context.adminKey, context.previous);
      qc.invalidateQueries({ queryKey: [MEDIA_LINKS_KEY] });
    },
  });
}
export const useCreateMediaLink = () => useSaveMediaLink(true);
export const useUpdateMediaLink = () => useSaveMediaLink(false);

export const useDeleteMediaLink = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: mediaLinksApi.delete,
    onSuccess: () => { qc.invalidateQueries({ queryKey: [MEDIA_LINKS_KEY] }); toast.success('Link or video deleted'); },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
};
