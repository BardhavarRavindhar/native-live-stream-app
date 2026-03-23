const {Platform, PermissionsAndroid, Alert} = require('react-native');
import {useCallback} from 'react';
import {PERMISSIONS, RESULTS, request} from 'react-native-permissions';
import {EPermissionTypes} from '../Screens/MainStack/CameraScanner/constants';
import {isAndroid, isIos} from '../Screens/MainStack/CameraScanner/helpers';
export async function hasAndroidPermission() {
  const getCheckPermissionPromise = () => {
    if (Platform.Version >= 33) {
      return Promise.all([
        PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
        ),
        PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
        ),
      ]).then(
        ([hasReadMediaImagesPermission, hasReadMediaVideoPermission]) =>
          hasReadMediaImagesPermission && hasReadMediaVideoPermission,
      );
    } else {
      return PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      );
    }
  };

  const hasPermission = await getCheckPermissionPromise();
  if (hasPermission) {
    return true;
  }
  const getRequestPermissionPromise = () => {
    if (Platform.Version >= 33) {
      return PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
      ]).then(
        statuses =>
          statuses[PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES] ===
            PermissionsAndroid.RESULTS.GRANTED &&
          statuses[PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO] ===
            PermissionsAndroid.RESULTS.GRANTED,
      );
    } else {
      return PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      ).then(status => status === PermissionsAndroid.RESULTS.GRANTED);
    }
  };

  return await getRequestPermissionPromise();
}

export const isPermitted = async () => {
  if (Platform.OS === 'android') {
    if (Platform.Version >= 33) {
      return true;
    }

    const permission = PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE;

    const hasPermission = await PermissionsAndroid.check(permission);
    if (hasPermission) {
      return true;
    }

    const status = await PermissionsAndroid.request(permission);
    return status === 'granted';
  } else {
    return true;
  }
};

export const requestCameraPermission = async () => {
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.CAMERA,
      {
        title: 'JamRack App Camera Permission',
        message: 'JamRack App needs access to your camera ',
      },
    );
    if (granted === PermissionsAndroid.RESULTS.GRANTED) {
      return true;
    } else {
      console.log('Camera permission denied');
    }
  } catch (err) {
    console.warn(err);
  }
};

export const usePermissions = typeOfPermission => {
  const getPermission = useCallback(() => {
    //check if typeOfPermission exist in EPermissionTypes
    if (
      !typeOfPermission ||
      !Object.values(EPermissionTypes).includes(typeOfPermission)
    ) {
      throw new Error('Unsupported Type of permission.');
    }
    if (isIos) {
      switch (typeOfPermission) {
        case EPermissionTypes.CAMERA:
          return PERMISSIONS.IOS.CAMERA;
        default:
          return PERMISSIONS.IOS.CAMERA;
      }
    }

    if (isAndroid) {
      switch (typeOfPermission) {
        case EPermissionTypes.CAMERA:
          return PERMISSIONS.ANDROID.CAMERA;
        default:
          return PERMISSIONS.ANDROID.CAMERA;
      }
    }

    throw new Error('Unsupported Operating System.');
  }, [typeOfPermission]);

  const askPermissions = useCallback(async () => {
    return new Promise(async (resolve, reject) => {
      //ask permissions from user
      //if error present, return error
      try {
        await request(getPermission()).then(result => {
          console.log('result', result);
          switch (result) {
            case RESULTS.UNAVAILABLE:
              return reject({
                type: RESULTS.UNAVAILABLE,
              });
            case RESULTS.DENIED:
              return reject({
                type: RESULTS.DENIED,
              });
            case RESULTS.GRANTED:
              return resolve({
                type: RESULTS.GRANTED,
              });
            case RESULTS.BLOCKED:
              return reject({
                type: RESULTS.BLOCKED,
              });
            case RESULTS.LIMITED:
              return resolve({
                type: RESULTS.LIMITED,
              });
          }
        });
      } catch (e) {
        return reject({
          isError: true,
          errorMessage:
            e?.data?.message ||
            e.message ||
            'Something went wrong while taking permissions.',
        });
      }
    });
  }, [getPermission]);

  return {
    askPermissions,
  };
};
