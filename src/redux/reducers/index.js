import {combineReducers} from 'redux';
import auth from './auth';
import types from '../types';
import UserdetailsReducer from './Userdetails';
import UserReducer from './UserSlice';
const appReducer = combineReducers({
  auth,
  UserdetailsReducer,
  UserReducer,
});
const rootReducer = (state, action) => {
  if (action.type == types.CLEAR_REDUX_STATE) {
    state = undefined;
  }
  return appReducer(state, action);
};
export default rootReducer;
