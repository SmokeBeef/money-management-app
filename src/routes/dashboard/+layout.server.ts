import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types.d.ts';
import { auth } from '$lib/server/auth.js';

export const load = (async ({ request }) => {
    const session = await auth.api.getSession({ headers: request.headers })
    console.log(session)
    if (!session) {
        redirect(302, '/auth/login');
    }
    return {
        user: session.user
    };
}) satisfies LayoutServerLoad;