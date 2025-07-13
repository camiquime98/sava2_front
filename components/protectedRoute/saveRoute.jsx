'use server'

import { cookies } from 'next/headers'

const SaveRoute = async ({ routeInfo, title, isLogged, user, role, token }) => {
    const cooki = cookies()

    const options = {
        maxAge: 3 * 24 * 60 * 60,
        path: '/',
        httpOnly: true
    }

    if (routeInfo) {
        await cooki.set('route', routeInfo, options)
    }

    if (title) {
        await cooki.set('title', title, options)
    }

    if (isLogged) {
        await cooki.set('isLogged', isLogged, options)
    }

    if (user) {
        await cooki.set('user', user, options)
    }

    if (role) {
        await cooki.set('role', role, options)
    }

    if (token) {
        await cooki.set('token', token, options)
    }
}

export default SaveRoute