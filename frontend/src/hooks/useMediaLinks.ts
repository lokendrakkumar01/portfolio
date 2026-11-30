import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { mediaLinksApi } from '../api/mediaLinks.api';
import { getErrorMessage } from '../api/client';
import type { MediaLink } from '../types';

export const MEDIA_LINKS_KEY = 'media-links';
export const useMediaLinks = () => useQuery({ queryKey: [MEDIA_LINKS_KEY], queryFn: mediaLinksApi.getAll, staleTime: 30_000 });

function useSaveMediaLink(isCreate: boolean) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: Partial<MediaLink> }) => id ? mediaLinksApi.update(id, data) : mediaLinksApi.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: [MEDIA_LINKS_KEY] }); toast.success(isCreate ? 'Link or video added' : 'Link or video updated'); },
    onError: (error) => toast.error(getErrorMessage(error)),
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
