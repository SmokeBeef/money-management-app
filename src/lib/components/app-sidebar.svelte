<script lang="ts">
    import * as Sidebar from "$lib/components/ui/sidebar/index.js";
    import {
        CalendarIcon,
        HouseIcon,
        InboxIcon,
        SearchIcon,
        SettingsIcon,
        User2Icon,
    } from "@lucide/svelte";
    import type { User } from "better-auth";

    const { user = undefined } = $props<{ user?: User }>();

    const items = [
        {
            title: "Home",
            url: "#",
            icon: HouseIcon,
        },
        {
            title: "Inbox",
            url: "#",
            icon: InboxIcon,
        },
        {
            title: "Calendar",
            url: "#",
            icon: CalendarIcon,
        },
        {
            title: "Search",
            url: "#",
            icon: SearchIcon,
        },
        {
            title: "Settings",
            url: "#",
            icon: SettingsIcon,
        },
    ];
</script>

<Sidebar.Root>
    <Sidebar.Content>
        <Sidebar.Group>
            <Sidebar.GroupLabel>Application</Sidebar.GroupLabel>
            <Sidebar.GroupContent>
                <Sidebar.Menu>
                    {#each items as item (item.title)}
                        <Sidebar.MenuItem>
                            <Sidebar.MenuButton>
                                {#snippet child({ props })}
                                    <a href={item.url} {...props}>
                                        <item.icon />
                                        <span>{item.title}</span>
                                    </a>
                                {/snippet}
                            </Sidebar.MenuButton>
                        </Sidebar.MenuItem>
                    {/each}
                </Sidebar.Menu>
            </Sidebar.GroupContent>
        </Sidebar.Group>
        {#if user}
            <div class="flex items-center gap-3 p-2">
                {#if user.image}
                    <img
                        src={user.image}
                        alt={user.name}
                        class="w-8 h-8 rounded-full"
                    />
                {:else}
                    <div class="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                        <User2Icon class="w-4 h-4" />
                    </div>
                     

                {/if}
                <div class="flex flex-col">
                    <span class="font-medium">{user.name}</span>
                    <span class="text-sm text-muted-foreground"
                        >{user.email}</span
                    >
                </div>
            </div>
        {/if}
    </Sidebar.Content>
</Sidebar.Root>
