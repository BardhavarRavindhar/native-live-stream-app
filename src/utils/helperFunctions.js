import AsyncStorage from '@react-native-async-storage/async-storage';
import FlashMessage, {showMessage} from 'react-native-flash-message';
import colors from '../styles/colors';

export const storeData = async (key, value) => {
  try {
    var jsonValue = value;
    if (typeof value !== 'string') {
      jsonValue = JSON.stringify(value);
    }
    await AsyncStorage.setItem(key, jsonValue);
  } catch (e) {
    return e;
  }
};

export const getData = async key => {
  try {
    const res = await AsyncStorage.getItem(key);
    return res != null
      ? typeof res !== 'string'
        ? JSON.parse(res)
        : res
      : null;
  } catch (e) {
    return e;
    // error reading value
  }
};

export const showError = message => {
  showMessage({
    type: 'danger',
    // icon: 'danger',
    message,
    duration: 2000,
    backgroundColor: '#F43738', // background color
    color: colors.whiteColor, // text color
  });
};

export const showSucess = message => {
  showMessage({
    type: 'success',
    // icon: 'success',
    message,
    duration: 2000,
    backgroundColor: '#BB8A01', // background color
    color: colors.whiteColor, // text color
  });
};
