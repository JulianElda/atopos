<script lang="ts">
  import type { Snippet } from "svelte";

  import "@fontsource/cinzel/latin-600.css";
  import "@fontsource/cormorant-garamond/latin-600.css";
  import "@fontsource/eb-garamond/latin-400.css";
  import "@fontsource/eb-garamond/latin-400-italic.css";

  import "./layout.css";

  interface LayoutProps {
    children: Snippet;
  }

  const { children }: LayoutProps = $props();
</script>

<svelte:head>
  <title>Atopos</title>
</svelte:head>

{@render children()}
