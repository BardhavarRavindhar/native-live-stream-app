import {createSlice} from '@reduxjs/toolkit';

const initialState = {
  userdetails: undefined,
  isLoading: true,
  isError: false,
  isSuccess: false,
};

export const userdetailsSlice = createSlice({
  name: 'userdetails',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.userdetails = undefined;
      state.isLoading = true;
      state.isError = false;
      state.isSuccess = false;
    },
    setSuccess: (state, action) => {
      //  const video = action.payload;
      state.userdetails = action.payload;
      state.isSuccess = true;
      state.isLoading = false;
      state.isError = false;
    },
    setError: (state, action) => {
      //  const video = action.payload;
      state.userdetails = action.payload;
      state.isLoading = false;
      state.isError = true;
      state.isSuccess = false;
    },
    //     resetState: (state) => {
    //       state.loading = false;
    //       state.success = false;
    //       state.value = initialState.value;
    //     },
  },
});

export const {setLoading, setSuccess, setError} = userdetailsSlice.actions;

export default userdetailsSlice.reducer;
