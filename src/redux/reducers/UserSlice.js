import axiosInstance from '../../utils/axiosInstance';
const {createSlice, createAsyncThunk} = require('@reduxjs/toolkit');

const initialState = {
  userdetails: undefined,
  isLoading: true,
  isError: false,
  isSuccess: false,
};

export const fetchUser = createAsyncThunk(
  'fetchuser',
  async (arg, {getState}) => {
    //     const state = getState();
    //     console.log('state', state);

    try {
      const response = await axiosInstance.get(
        `users/getUser/${arg?.data?._id}`,
      );

      const data = await response.data;
      return data;
    } catch (error) {
      console.log(error);
    }
  },
);

const UserSlice = createSlice({
  name: 'userdetails',
  initialState,
  extraReducers: builder => {
    builder.addCase(fetchUser.pending, (state, action) => {
      state.isLoading = true;
      state.isError = false;
      state.isSuccess = false;
    });
    builder.addCase(fetchUser.fulfilled, (state, action) => {
      state.isLoading = false;
      state.isError = false;
      state.isSuccess = true;
      state.userdetails = action.payload;
    });
    builder.addCase(fetchUser.rejected, (state, action) => {
      state.isLoading = false;
      state.isError = true;
      state.isSuccess = false;
      state.userdetails = action.payload;
    });
  },
});

export default UserSlice.reducer;
