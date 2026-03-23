import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {getData, showError} from '../utils/helperFunctions';
import {USER_AUTH, CLEAR_REDUX_STATE} from '../redux/types';
import {API_URL} from '@env';
import {userLogin} from '../redux/actions/auth';
import {saveUserData} from '../redux/reducers/auth';
import store from '../redux/store';
import axiosInstance from './axiosInstance';

let isRefreshing = false;
let failedRequests = [];

const onLogout = () => {
  AsyncStorage.removeItem('userData')
    .then(res => {
      console.log('user remove suceessfully..!!');
      store.dispatch(saveUserData({}));
    })
    .catch(error => {});
};

axiosInstance.interceptors.request.use(
  async config => {
    let initData = await getData('userData');
    // const userData = JSON.parse(await AsyncStorage.getItem(USER_AUTH));
    // console.log('INTERCEPTOR', userData);
    const userData = JSON.parse(initData);
    // console.log('userData1', userData);
    // console.log('token', userData.data);
    if (userData) {
      // console.log('token', userData?.tokens?.access?.token);
      // config.headers.Authorization = 'fdgdfgdfgdf';
      config.headers.Authorization = `Bearer ${userData?.tokens?.access?.token}`;
    }
    return config;
  },

  err => Promise.reject(err),
);

axiosInstance.interceptors.response.use(
  response => {
    if (
      response.status >= 200 &&
      response.status < 300 &&
      response.data.success
    ) {
      return response;
    } else {
      return new Promise((resolve, reject) => {
        resolve(response);
      });
    }
  },

  async error => {
    const originalRequest = error.config;

    if (
      error.response &&
      error.response.status === 401 &&
      !originalRequest._retry
    ) {
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const userData = JSON.parse(await getData('userData'));
          const refreshedToken = await refreshToken(
            userData.tokens.refresh.token,
          );
          let newTokens = refreshedToken;
          // console.log('newTokens', newTokens);
          userData.tokens = newTokens;
          userLogin(userData);
          store.dispatch(saveUserData(userData));
          axiosInstance.defaults.headers.common.Authorization = `Bearer ${refreshedToken?.access?.token}`;
          failedRequests.forEach(request => {
            request.headers.Authorization = `Bearer ${refreshedToken?.access?.token}`;
            axiosInstance(request);
          });
          failedRequests = [];
          return axiosInstance(originalRequest);
        } catch (err) {
          return Promise.reject(error);
        } finally {
          isRefreshing = false;
        }
      } else {
        return new Promise((resolve, reject) => {
          failedRequests.push(originalRequest);
          resolve();
        });
      }
    }

    return Promise.reject(error);
  },
);

const refreshToken = async token => {
  try {
    const response = await axios.post(`${API_URL}/auth/refresh-tokens`, {
      refreshToken: token,
    });
    if (response.data) {
      return response.data;
    }
    return null;
  } catch (error) {
    onLogout();
    throw error;
  }
};

export default axiosInstance;
