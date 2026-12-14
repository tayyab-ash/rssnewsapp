import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api } from "./client";

export const useCategories = () =>
  useQuery({
    queryKey: ["categories"],
    queryFn: () => api("/categories").then((d) => d.categories),
    staleTime: 10 * 60 * 1000,
  });

// Every site, or the sites of one category.
export const useSites = (category) =>
  useQuery({
    queryKey: ["sites", category || "all"],
    queryFn: () => api("/sites", { query: { category } }).then((d) => d.sites),
    staleTime: 10 * 60 * 1000,
  });

export const useFolders = () =>
  useQuery({
    queryKey: ["folders"],
    queryFn: () => api("/folders").then((d) => d.folders),
  });

// Pages of articles. filter is one of { following: true }, { site } or { folder }.
export const useArticles = (filter) =>
  useInfiniteQuery({
    queryKey: ["articles", filter],
    queryFn: ({ pageParam }) =>
      api("/articles", { query: { ...filter, cursor: pageParam } }),
    initialPageParam: undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor || undefined,
  });

const useFolderMutation = (mutationFn) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["folders"] });
      queryClient.invalidateQueries({ queryKey: ["articles"] });
    },
  });
};

export const useCreateFolder = () =>
  useFolderMutation((name) => api("/folders", { method: "POST", body: { name } }).then((d) => d.folder));

export const useFollowSite = () =>
  useFolderMutation(({ folderId, siteId }) =>
    api(`/folders/${folderId}/sites`, { method: "POST", body: { siteId } })
  );
