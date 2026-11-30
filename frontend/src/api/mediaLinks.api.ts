import { apiClient } from './client';
import type { ApiResponse, MediaLink } from '../types';

export const mediaLinksApi = {
  getAll: () => apiClient.get<ApiResponse<MediaLink[]>>('/media-links').then((r) => r.data),
  create: (data: Partial<MediaLink>) => apiClient.post<ApiResponse<MediaLink>>('/media-links', data).then((r) => r.data),
  update: (id: string, data: Partial<MediaLink>) => apiClient.put<ApiResponse<MediaLink>>(`/media-links/${id}`, data).then((r) => r.data),
  delete: (id: string) => apiClient.delete<ApiResponse<null>>(`/media-links/${id}`).then((r) => r.data),
};
