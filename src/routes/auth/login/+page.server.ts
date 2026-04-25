import { superValidate } from 'sveltekit-superforms';
import { zod4Client, zod4 } from "sveltekit-superforms/adapters";
import type { PageServerLoad } from './$types.d.ts';
import type { Actions } from './$types.js';
import { loginSchema } from './schema.ts';
import { auth } from '$lib/server/auth.js';
import { fail, redirect } from '@sveltejs/kit';
import { APIError } from 'better-auth';

export const load = (async (event) => {
    const session = await auth.api.getSession({ headers: event.request.headers });
    if (session?.user) {
        return redirect(302, '/dashboard');
    }
    return {
        form: await superValidate(zod4(loginSchema))
    };
}) satisfies PageServerLoad;

export const actions = {
    default: async (event) => {
        const form = await superValidate(event.request, zod4(loginSchema));
        try {
            const { data, valid, errors, message } = form

            if (!valid) {
                return fail(400, {
                    success: false,
                    errors,
                    message,
                    form 
                })
            }

            const { email, password, rememberMe } = data;

            await auth.api.signInEmail({
                body: {
                    email,
                    password,
                    rememberMe,
                    callbackURL: '/auth/verification-success'
                }
            });
        } catch (error) {
            if (error instanceof APIError) {
                return fail(400, { success: false, message: error.message || 'Signin failed', form });
            }
            if (error instanceof Error) {
                return fail(500, { success: false, message: error.message || 'Unexpected error', form });
            }
            console.log(error)
            return fail(500, { success: false, message: 'Unexpected error', form });
        }
        return redirect(302, '/dashboard');
    }
} satisfies Actions