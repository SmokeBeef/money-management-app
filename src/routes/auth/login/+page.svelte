<script lang="ts">
    import Button from "$lib/components/ui/button/button.svelte";
    import * as Card from "$lib/components/ui/card/index.ts";
    import { superForm } from "sveltekit-superforms";
    import type { PageProps } from "./$types";
    import { zod4Client, zod4 } from "sveltekit-superforms/adapters";
    import { loginSchema } from "./schema.ts";
    import * as Form from "$lib/components/ui/form/index.ts";
    import * as InputGroup from "$lib/components/ui/input-group/index.ts";
    import Input from "$lib/components/ui/input/input.svelte";
    import { EyeIcon, EyeClosedIcon, LoaderCircleIcon } from "@lucide/svelte";
    import { Checkbox } from "$lib/components/ui/checkbox/index.ts";

    let { data, form: formResult }: PageProps = $props();

    let showPassword = $state(false);

    const form = superForm(data.form, {
        validators: zod4Client(loginSchema),
        // clearOnSubmit: "none",
        resetForm: false,
    });
    const { form: formData, enhance, submit, submitting } = form;

    $effect(() => {
            console.log(formResult);
        
    });
</script>

<form
    // action="?"
    method="POST"
    use:enhance
    class="min-h-svh flex justify-center items-center"
>
    <Card.Root class="max-w-[500px] h-fit mx-auto my-auto flex-1">
        <Card.Header>
            <Card.Title>Login</Card.Title>
            <Card.Description>Welcome Back</Card.Description>
            {#if formResult?.message}
                <Card.Description class="text-destructive"
                    >{formResult.message}</Card.Description
                >
            {/if}
        </Card.Header>
        <Card.Content>
            <Form.Field {form} name="email">
                <Form.Control>
                    {#snippet children({ props })}
                        <Form.Label>Email</Form.Label>
                        <Input {...props} bind:value={$formData.email} />
                    {/snippet}
                </Form.Control>
                <Form.Description />
                <Form.FieldErrors />
            </Form.Field>
            <Form.Field {form} name="password">
                <Form.Control>
                    {#snippet children({ props })}
                        <Form.Label>Password</Form.Label>
                        <InputGroup.Root>
                            <InputGroup.Input
                                type={showPassword ? "text" : "password"}
                                {...props}
                                bind:value={$formData.password}
                            />
                            <InputGroup.Addon align="inline-end">
                                <InputGroup.Button
                                    type="button"
                                    onclick={() => (showPassword = !showPassword)}
                                >
                                    {#if showPassword}
                                        <EyeClosedIcon />
                                    {:else}
                                        <EyeIcon />
                                    {/if}
                                </InputGroup.Button>
                            </InputGroup.Addon>
                        </InputGroup.Root>
                    {/snippet}
                </Form.Control>
                <Form.Description />
                <Form.FieldErrors />
            </Form.Field>
            <Form.Field {form} name="rememberMe" class="flex items-center gap-2">
                <Form.Control>
                    {#snippet children({ props })}
                        <Checkbox {...props} bind:checked={$formData.rememberMe} />
                        <Form.Label>Remember me</Form.Label>
                    {/snippet}
                </Form.Control>
                <Form.Description />
                <Form.FieldErrors />
            </Form.Field>
        </Card.Content>
        <Card.Footer>
            <Button disabled={$submitting} type="submit" class="w-full">
                {#if $submitting}
                    <LoaderCircleIcon class="animate-spin" />
                {:else}
                    Sign In
                {/if}
            </Button>
        </Card.Footer>
    </Card.Root>
</form>
