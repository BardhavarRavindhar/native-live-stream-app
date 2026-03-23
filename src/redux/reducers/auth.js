import {createSlice} from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'userData',
  initialState: {
    userData: undefined,
    userToken: {},
  },
  reducers: {
    saveUserData: (state, action) => {
      state.userData = action.payload;
    },
    saveUserToken: (state, action) => {
      state.userToken = action.payload;
    },
  },
});

export const {saveUserData, saveUserToken} = authSlice.actions; //saveUserCar

export default authSlice.reducer;
