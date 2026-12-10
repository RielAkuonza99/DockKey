import { useRouter } from "expo-router";
import { useCallback } from "react";
import { useToolUsageStore } from "../usage/tool-usage-store";
import type { Tool } from "./catalog";

/** Opens a tool and records the launch for the personalised Home pick. */
export function useToolLaunch() {
  const router = useRouter();
  const record = useToolUsageStore((state) => state.record);

  return useCallback(
    (tool: Tool) => {
      if (tool.href && tool.status === "active") {
        record(tool.slug);
        router.push(tool.href as never);
        return;
      }
      if (tool.href) {
        // Tool dengan halaman sendiri tetapi belum aktif (mis. Instagram "Segera").
        router.push(tool.href as never);
        return;
      }
      router.push({ pathname: "/coming-soon/[slug]", params: { slug: tool.slug } } as never);
    },
    [record, router]
  );
}
