import React, {useState, useEffect} from 'react';
import {
  View,
  StyleSheet,
  Platform,
  PermissionsAndroid,
  Text,
  TouchableOpacity,
  SafeAreaView,
  Share,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useNavigation} from '@react-navigation/native';
import QRCode from 'react-native-qrcode-svg';
import {useSelector} from 'react-redux';
import RNFetchBlob from 'rn-fetch-blob';
import {CameraRoll} from '@react-native-camera-roll/camera-roll';
import {showSucess} from '../../../utils/helperFunctions';
import {moderateScale} from '../../../styles/responsiveSize';
import colors from '../../../styles/colors';
import {isPermitted} from '../../../utils/Permission';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import RNFS from 'react-native-fs';

const Scanner = ({route}) => {
  const {value} = route.params;
  const insets = useSafeAreaInsets();
  const userData = useSelector(state => state.auth.userData);
  const navigation = useNavigation();
  const [QRImage, setQRImage] = useState('');
  const ref = React.useRef();

  const GenerateQR = () => {
    ref.current.toDataURL(data => {
      handleSave(data);
    });
  };

  const handleSave = async qrvalue => {
    if (Platform.OS === 'android') {
      const isReadGranted = await isPermitted();
      if (isReadGranted) {
        const dirs = RNFetchBlob.fs.dirs;
        // const qrcode_data = QRImage.split('data:image/png;base64,');
        const filePath =
          dirs.DownloadDir + '/' + 'QRCode' + new Date().getSeconds() + '.png';

        RNFetchBlob.fs
          .writeFile(filePath, qrvalue, 'base64')
          .then(() => {
            CameraRoll.save(filePath, {type: 'photo'})
              .then(() => {
                showSucess('QR saved successfully');
              })
              .catch(err => console.log('Error saving to gallery: ', err));
          })
          .catch(errorMessage => console.log('QR save error: ', errorMessage));
      }
    } else if (Platform.OS === 'ios') {
      const filePath = `${RNFS.DocumentDirectoryPath}/qr-code.png`;

      RNFS.writeFile(filePath, qrvalue, 'base64')
        .then(() => {
          Share.share({
            url: `file://${filePath}`,
            message: 'Hey, this is my QR code!',
          })
            .then(() => {
              // console.log('Share successful');
            })
            .catch(error => {
              console.error('Error sharing QR code:', error);
              Alert.alert('Error', 'Could not share the QR code');
            });
        })
        .catch(error => {
          console.error('Error saving QR code:', error);
          Alert.alert('Error', 'Could not save the QR code');
        });
    }
  };

  // const handleShare = async () => {
  //   const options = {
  //     message: 'hello',
  //     title: 'Share your QRcode',
  //     url: QRImage,
  //   };
  //   let result = await Share.share(options);
  //   if (result.action === Share.sharedAction) {
  //     if (result.activityType) {
  //       // shared with activity type of result.activityType
  //     } else {
  //       // shared
  //     }
  //   } else if (result.action === Share.dismissedAction) {
  //     // dismissed
  //   }
  // };

  // useEffect(() => {
  //   GenerateQR();
  // }, [value]);
  return (
    <SafeAreaView style={styles.container}>
      <View
        style={{
          position: 'absolute',
          top: insets.top + moderateScale(14),
          right: moderateScale(14),
          zIndex: 150,
        }}>
        <Icon
          name="close-circle"
          color={colors.themeColor}
          size={34}
          onPress={() => navigation.goBack()}
        />
      </View>
      <Text style={styles.qrText}>Scan QR Code</Text>
      <QRCode
        size={260}
        quietZone={14}
        value={value._id}
        logoBackgroundColor="transparent"
        getRef={ref}
      />
      {/* Buttons Container at Bottom */}
      <View style={styles.buttonContainer}>
        {/* <TouchableOpacity style={styles.button} onPress={handleShare}>
          <Text style={styles.save}>Share</Text>
        </TouchableOpacity> */}
        <TouchableOpacity
          activeOpacity={1}
          style={[styles.button, {backgroundColor: colors.grayColor}]}
          onPress={GenerateQR}>
          <Text style={styles.save}>Save</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default Scanner;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrText: {
    top: -10,
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 30, // Adjust for desired spacing from bottom
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '90%',
  },
  button: {
    flex: 1,
    borderRadius: 30,
    padding: 15,
    marginHorizontal: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#24A0ED',
  },
  save: {
    color: '#fff',
    fontSize: 16,
    textTransform: 'capitalize',
  },
});
