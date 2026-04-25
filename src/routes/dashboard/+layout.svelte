<script lang="ts">
    import AppSidebar from '$lib/components/app-sidebar.svelte';
    import * as Sidebar from '$lib/components/ui/sidebar/index.js';
    import type { LayoutProps } from './$types.ts';

    let { data, children }: LayoutProps = $props();
</script>

<Sidebar.Provider>
    <AppSidebar user={data.user} />
    <main>
        <Sidebar.Trigger />
        {@render children()}
    </main>
</Sidebar.Provider>