import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

const BASE_URL = "https://dev.recollect.in/api/v1";




export const providerLoginApi = async (payload) => {
  try {
    const res = await axios.post(
      `${BASE_URL}/auth/get-provider-otp`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return res.data;
  } catch (error) {
    console.log("Provider login API error:", error?.response?.data || error);
    throw error;
  }
};

export const providerVerifyOtpApi = async (payload) => {
  try {
    const res = await axios.post(
      `${BASE_URL}/auth/get-provider-token`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return res.data;
  } catch (error) {
    console.log(
      "Provider verify OTP API error:",
      error?.response?.data || error
    );
    throw error;
  }
};


const TOKEN_KEY = "providerToken";
console.log("token",TOKEN_KEY)
export const getAssignableOrders = async (page = 0, size = 20) => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
console.log("token",token);
  return axios.get(
    `https://dev.recollect.in/api/v1/order/list-assignable?size=${size}&page=${page}&sort=id`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );
};
export const selfAssignOrder = async (orderId) => {
  const token = await AsyncStorage.getItem("providerToken");

  return axios.post(
    `https://dev.recollect.in/api/v1/order/self-assign/${orderId}`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
};

export const getOrderHistory = async (page = 0, size = 20) => {
  try {
    const token = await AsyncStorage.getItem("providerToken");

    const res = await axios.get(
      `https://dev.recollect.in/api/v1/order/list-history?size=${size}&page=${page}&sort=id&direction=DESC`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

   
    return res.data?.data;

  } catch (error) {
    console.log("ORDER HISTORY ERROR:", error?.response?.data || error.message);
    throw error;
  }
};


export const getOrderDetails = async (orderId) => {
  try {
    const token = await AsyncStorage.getItem("providerToken");

    const res = await axios.get(
      `https://dev.recollect.in/api/v1/order/details/${orderId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return res.data?.data;

  } catch (error) {
    console.log("ORDER DETAILS ERROR:", error?.response?.data || error.message);
    throw error;
  }
};


// const TOKEN_KEY = "providerToken";

export const getOrderCartItems = async (orderId) => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);

  return axios.get(
    `https://dev.recollect.in/api/v1/order/list-cart/${orderId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );
};

export const captureOrderWeights = async (orderId, items) => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);

  return axios.put(
    `https://dev.recollect.in/api/v1/order/capture-weights/${orderId}`,
    { items },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

};

export const getOrderInvoice = async (orderId) => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);

  return axios.get(
    `https://dev.recollect.in/api/v1/order/invoice/${orderId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );
};





// export const getOrderInvoice = async (orderId) => {
//   const token = await AsyncStorage.getItem(TOKEN_KEY);

//   return axios.get(
//     `https://dev.recollect.in/api/v1/order/invoice/${orderId}`,
//     {
//       headers: {
//         Authorization: `Bearer ${token}`,
//         "Content-Type": "application/json",
//       },
//     }
//   );
// };


export const markStartLocation = async (orderId) => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);

  return axios.post(
    `https://dev.recollect.in/api/v1/order/self-head-address/${orderId}`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );
};

// services/Providerauth/auth.js

export const markReachLocation = async (orderId) => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);

  return axios.post(
    `https://dev.recollect.in/api/v1/order/self-reach-address/${orderId}`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );
};


const BIO_WASTE_CATEGORIES_URL =
  'https://dev.recollect.in/api/v1/mobile/list-bio-waste-categories';



export const getBioWasteCategories = async (token = null) => {
  try {

 const token = await AsyncStorage.getItem(TOKEN_KEY);
    const res = await axios.get(BIO_WASTE_CATEGORIES_URL,     {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
console.log("categories",res);
    const payload = res?.data ?? res;
    return payload?.data ?? [];
  } catch (err) {
    console.log(
      'GET BIO WASTE CATEGORIES ERROR:',
      err?.response?.data ?? err?.message ?? err
    );
    throw err;
  }
};



const SCRAP_WASTE_CATEGORIES_URL =
  'https://dev.recollect.in/api/v1/mobile/list-scrap-categories';

export const getScrapCategories = async (token = null, districtId) => {
  try {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await axios.get(
      `${SCRAP_WASTE_CATEGORIES_URL}?districtId=${districtId}`,
      {
        timeout: 10000,
        headers,
      }
    );

    console.log("scrapres", res);

    const payload = res?.data ?? res;
    return payload?.data ?? [];
  } catch (err) {
    console.log(
      "GET SCRAP WASTE CATEGORIES ERROR:",
      err?.response?.data ?? err?.message ?? err
    );
    throw err;
  }
};