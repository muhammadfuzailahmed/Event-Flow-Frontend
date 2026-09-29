import { api } from "../api/axios"

const logoutUser = async () => {
    const response = await api.post("/auth/logout")
    return response.data;
}

export {
    logoutUser
}