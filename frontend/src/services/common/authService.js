
import axios from "axios";

const API_URL = "http://localhost:4444/api";

export const getProfile = async (token, signal) => {

    const response = await axios.get(
        `${API_URL}/profile`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            },
            signal
        }
    );

    return {
        response: {
            ok: true,
            status: response.status
        },
        data: response.data
    };
};
