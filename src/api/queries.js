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

// Sites of one category, sites matching a search, or every site.
export const useSites = ({ category, search } = {}) =>
  useQuery({
    queryKey: ["sites", { category, search }],
    queryFn: () => api("/sites", { query: { category, search } }).then((d) => d.sites),
    staleTime: 10 * 60 * 1000,
  });

export const useFolders = () =>
  useQuery({
    queryKey: ["folders"],
    queryFn: () => api("/folders").then((d) => d.folders),
  });

const useArticlePages = (queryKey, path, filter) =>
  useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => api(path, { query: { ...filter, cursor: pageParam } }),
    initialPageParam: undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor || undefined,
  });

// Pages of articles. filter has one of following, site or folder, and can
// add hours to show only recent ones.
export const useArticles = (filter) => useArticlePages(["articles", filter], "/articles", filter);

// The user's "pins" or "readlater" list.
export const useSavedArticles = (list) => useArticlePages(["saved", list], `/saved/${list}`);

// Pins an article or puts it on Read Later, or takes it off again:
// mutate({ article, changes: { pinned: true } }).
export const useSaveArticle = () => {
  const queryClient = useQueryClient();
  const show = (id, changes) => {
    const update = (data) =>
      data && {
        ...data,
        pages: data.pages.map((page) => ({
          ...page,
          articles: page.articles.map((a) => (a.id === id ? { ...a, ...changes } : a)),
        })),
      };
    queryClient.setQueriesData({ queryKey: ["articles"] }, update);
    queryClient.setQueriesData({ queryKey: ["saved"] }, update);
  };
  return useMutation({
    mutationFn: ({ article, changes }) =>
      api(`/saved/${article.id}`, { method: "PUT", body: changes }),
    // Change the icon at once, and change it back if the request fails.
    onMutate: ({ article, changes }) => show(article.id, changes),
    onError: (error, { article, changes }) =>
      show(
        article.id,
        Object.fromEntries(Object.keys(changes).map((key) => [key, article[key]]))
      ),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["saved"] }),
  });
};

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

export const useUnfollowSite = () =>
  useFolderMutation(({ folderId, siteId }) =>
    api(`/folders/${folderId}/sites/${siteId}`, { method: "DELETE" })
  );

export const useRenameFolder = () =>
  useFolderMutation(({ folderId, name }) =>
    api(`/folders/${folderId}`, { method: "PATCH", body: { name } })
  );

export const useDeleteFolder = () =>
  useFolderMutation((folderId) => api(`/folders/${folderId}`, { method: "DELETE" }));
