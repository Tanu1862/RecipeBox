import api from "../../api/axiosInstance";
export const getFeedRequest=async params=>(await api.get("/feed",{params})).data.data;
