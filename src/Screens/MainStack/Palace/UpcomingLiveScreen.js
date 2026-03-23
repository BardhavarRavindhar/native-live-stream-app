import {
  Keyboard,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  View,
  NativeEventEmitter,
  NativeModules,
  Image,
  ActivityIndicator,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import {moderateScale, textScale, width} from '../../../styles/responsiveSize';
import HeaderComp from '../../../components/Header';
import {useNavigation} from '@react-navigation/native';
import fontFamily from '../../../styles/fontFamily';
import colors from '../../../styles/colors';
import {Dropdown, MultiSelect} from 'react-native-element-dropdown';
import Icons from 'react-native-vector-icons/Ionicons';
import RecordIcon from '../../../assets/svgs/record.svg';
import InputComp from '../../../components/InputComp';
import {ButtonComp} from '../../../components/ButtonComp';
import DatePicker from 'react-native-modern-datepicker';
import {getFormatedDate} from 'react-native-modern-datepicker';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import moment from 'moment';
import momentTz from 'moment-timezone';
import AntDesign from 'react-native-vector-icons/AntDesign';
import ImagePicker from 'react-native-image-crop-picker';
import {launchImageLibrary} from 'react-native-image-picker';
import {isValidVideo, showEditor} from 'react-native-video-trim';
import {hasAndroidPermission} from '../../../utils/Permission';
import {showError, showSucess} from '../../../utils/helperFunctions';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import HideWithKeyboard from 'react-native-hide-with-keyboard';
import {Video as VideoCompress} from 'react-native-compressor';
import {
  AWS_ACCESS_KEY_ID,
  AWS_BUCKET_NAME,
  AWS_REGION,
  AWS_SECRET_ACCESS_KEY,
} from '@env';
import {RNS3} from 'react-native-aws3';
import axiosInstance from '../../../utils/axiosInstance';
import {useSelector} from 'react-redux';
import FastImageComp from '../../../components/FastImageComp';
import {personUrl} from '../../../utils/config';
import RNFS from 'react-native-fs';
import socketManager from '../LiveStreaming/services/SocketManager';
import {generateRandomRoom} from '../LiveStreaming/Helper/Images';
const UpcomingLiveScreen = () => {
  const userData = useSelector(state => state.auth.userData);
  const navigation = useNavigation();
  const [isFocus, setIsFocus] = useState(false);
  const [progress, setProgress] = useState(null);
  const [loadprogg, setLoadProgg] = useState(false);
  const [isFocus1, setIsFocus1] = useState(false);
  const [value, setValue] = useState(null);
  const [value1, setValue1] = useState(null);
  const [selected, setSelected] = useState([]);
  const [category, setCategory] = useState([]);
  const [gift, setGift] = useState([]);
  const [inputs, setInputs] = useState({tags: ''});
  const [payType, setType] = useState('Paid');
  const [time, setTime] = useState('');
  const [video, setVideo] = useState(null);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [openStartDatePicker, setOpenStartDatePicker] = useState(false);
  const [tags, setTags] = useState([]);
  const bottomTabBarHeight = useBottomTabBarHeight();

  useEffect(() => {
    const eventEmitter = new NativeEventEmitter(NativeModules.VideoTrim);
    const subscription = eventEmitter.addListener('VideoTrim', async event => {
      switch (event.name) {
        case 'onStartTrimming': {
          //  console.log('onStartTrimming', event);
          break;
        }
        case 'onFinishTrimming': {
          //  console.log('onFinishTrimming', event);
          // setVideo(event.outputPath);
          setLoadProgg(true);
          await VideoCompress.compress(
            event.outputPath,
            {
              compressionMethod: 'auto',
              qualityType: 'low',
            },
            prog => {
              setProgress((prog * 100).toFixed(0));
            },
          ).then(async compressedFileUrl => {
            const destinationPath = `${
              Platform.OS === 'android'
                ? RNFS.TemporaryDirectoryPath
                : RNFS.DocumentDirectoryPath
            }/${Date.now()}.mp4`;

            if (await RNFS.exists(destinationPath)) {
              await RNFS.unlink(destinationPath);
            }

            if (event) {
              await RNFS.moveFile(compressedFileUrl, destinationPath);
              const newVideoUri = `file://${destinationPath}`;
              console.log('newVideoUri', newVideoUri);
              setVideo(newVideoUri);
              setLoadProgg(false);
            } else {
              console.log('compressedVid is not defined');
            }
          });

          break;
        }
        default:
          break;
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const handleSelectAndEditVideo = async () => {
    if (Platform.OS === 'android' && !(await hasAndroidPermission())) {
      return;
    }

    const result = await launchImageLibrary({
      mediaType: 'video',
      assetRepresentationMode: 'current',
    });

    if (result.assets && result.assets.length > 0) {
      const videoUri = result.assets[0].uri;
      console.log(videoUri);
      isValidVideo(videoUri).then(isValid => {
        if (isValid) {
          showEditor(videoUri, {
            maxDuration: 30,
            enableCancelTrimming: false,
            enableCancelTrimmingDialog: false,
            enableCancelDialog: false,
            enableSaveDialog: false,
            saveToPhoto: false,
          });
        } else {
          console.log('Selected file is not a valid video.');
        }
      });
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const res = await axiosInstance.get('category/getAllActiveCategory');
        if (res && res.data) {
          setCategory(res.data.data);
        }
      } catch (error) {}
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await axiosInstance.get('category/getAllActiveGift');
        if (res && res.data) {
          setGift(res.data.data);
        }
      } catch (error) {}
    })();
  }, []);

  const handleOnchange = (text, input) => {
    setInputs(prevState => ({...prevState, [input]: text}));
  };

  const handleSave = () => {
    if (inputs.tags.trim()) {
      setTags(prevTags => [...prevTags, inputs.tags.trim()]);
      setInputs(prevState => ({...prevState, ['tags']: ''}));
    }
  };
  const handleDelete = index => {
    Keyboard.dismiss();
    setTags(prevTags => prevTags.filter((_, i) => i !== index));
  };

  const today = new Date();
  const startDate = getFormatedDate(
    today.setDate(today.getDate()),
    'YYYY/MM/DD',
  );
  const [selectedStartDate, setSelectedStartDate] = useState('');
  const [startedDate, setStartedDate] = useState(startDate);

  function handleChangeStartDate(propDate) {
    setStartedDate(propDate);
  }

  const handleOnPressStartDate = () => {
    setOpenStartDatePicker(!openStartDatePicker);
  };

  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);

  const showDatePicker = () => {
    setDatePickerVisibility(true);
  };

  const hideDatePicker = () => {
    setDatePickerVisibility(false);
  };

  const handleConfirm = timeP => {
    const formattedTime = moment(timeP).format('h:mm A');
    setTime(formattedTime);
    hideDatePicker();
  };

  const renderItem = item => {
    const isSelected = selected.some(selectedItem => selectedItem === item._id);
    return (
      <View style={styles.item}>
        <Text style={styles.selectedTextStyle}>{item.name}</Text>
        <AntDesign
          color={isSelected ? colors.themeColor : colors.whiteColor}
          name="checkcircle"
          size={14}
        />
      </View>
    );
  };

  // const Category = [{label: 'Rock'}, {label: 'Jam'}];
  // const Gift = [
  //   {label: 'Trouser', value: '1'},
  //   {label: 'Jeans', value: '2'},
  //   {label: 'Hat', value: '3'},
  //   {label: 'Tshirt', value: '4'},
  //   {label: 'Hoodies', value: '5'},
  // ];

  const onValidate = () => {
    Keyboard.dismiss();
    let isValid = true;

    if (value === null) {
      showError('Select Your genre');
      isValid = false;
      return;
    }
    // if (tags.length <= 0) {
    //   showError('Write Your Tags');
    //   isValid = false;
    //   return;
    // } else if (tags.length > 5) {
    //   showError('Not Be More Than 5 Tags');
    //   isValid = false;
    //   return;
    // }
    if (selectedStartDate === '') {
      showError('Add Date');
      isValid = false;
      return;
    }

    if (time === '') {
      showError('Add Time');
      isValid = false;
      return;
    }

    // if (value1 === null) {
    //   showError('Select Gift Item');
    //   isValid = false;
    //   return;
    // }

    if (video === null) {
      showError('Select Promo Video');
      isValid = false;
      return;
    }

    if (image === null) {
      showError('Select Cover Image');
      isValid = false;
      return;
    }

    if (isValid) {
      onPressUploadVideo();
    }
  };

  const onPressUploadVideo = useCallback(() => {
    setLoading(true);
    const parsedDate = moment(selectedStartDate, 'YYYY-MM-DD');
    const newDate = parsedDate.format('MM/DD/YYYY').toString();
    const videoFile = {
      uri: video,
      name: `Video${Date.now()}.mp4`,
      type: 'video/mp4',
    };
    const imageFile = {
      uri: image,
      name: `Thumbnail${Date.now()}.jpg`,
      type: 'image/jpeg',
    };

    const options = {
      bucket: AWS_BUCKET_NAME,
      region: AWS_REGION,
      accessKey: AWS_ACCESS_KEY_ID,
      secretKey: AWS_SECRET_ACCESS_KEY,
      successActionStatus: 201,
    };

    console.log('options', options);

    const randStr = generateRandomRoom(9);

    const inputDateTime = `${newDate} ${time}`;
    const localDateTime = momentTz(inputDateTime, 'MM/DD/YYYY h:mm A');

    const utcDateTime = localDateTime.utc();

    RNS3.put(videoFile, options)
      .then(async videoRes => {
        if (videoRes.status === 201) {
          RNS3.put(imageFile, options)
            .then(async imageRes => {
              if (imageRes.status === 201) {
                const payload = {
                  promoVideo: videoRes.body.postResponse.location,
                  thumbImage: imageRes.body.postResponse.location,
                  categoryId: value._id,
                  userId: userData.data._id,
                  eventTime: time,
                  scheduleDate: newDate,
                  completeTime: utcDateTime,
                  tags: tags,
                  charges: payType,
                  mainRoom: randStr,
                  createrId: socketManager.socket.id,
                };

                if (value1 !== null) {
                  payload.giftsID = value1._id;
                }

                console.log('payload', payload);

                axiosInstance
                  .post('content/createContent', payload)
                  .then(resp => {
                    if (resp && resp.data) {
                      const mainRoom = randStr;
                      if (socketManager.isConnected()) {
                        socketManager.createMainRoom(
                          mainRoom,
                          userData?.data?._id,
                          false,
                        );
                      } else if (!socketManager.isConnected()) {
                        socketManager.reconnectSocket();
                        socketManager.createMainRoom(
                          mainRoom,
                          userData?.data?._id,
                          false,
                        );
                      }
                      navigation.goBack();
                    }
                  })
                  .catch(err => {
                    if (err && err.response && err.response.data) {
                      let errResp = err.response.data;
                      console.log('errresp', errResp);
                      showError(errResp.message);
                      setLoading(false);
                    }
                  })
                  .finally(() => {
                    setLoading(false);
                  });
              } else {
                console.error('Image upload error:', imageRes);
                showError('Failed to upload thumbnail image');
                setLoading(false);
              }
            })
            .catch(imageErr => {
              console.error('Image upload failed:', imageErr);
              setLoading(false);
            });
        } else {
          console.error('Video upload error:', videoRes);
          setLoading(false);
        }
      })
      .catch(videoErr => {
        console.error('Video upload failed:', videoErr);
        setLoading(false);
      });
  }, [
    video,
    selectedStartDate,
    tags,
    time,
    userData,
    value,
    value1,
    navigation,
    image,
    payType,
  ]);

  const onPressLibrary = () => {
    onGallery();
  };

  const onPressLibrary1 = async () => {
    if (Platform.OS === 'android' && !(await hasAndroidPermission())) {
      return;
    }
    onGallery();
  };

  const onGallery = () => {
    ImagePicker.openPicker({
      // multiple: true,
      mediaType: 'photo',
      // maxFiles: 4,
      // showsSelectedCount: true,
      width: 300,
      height: 400,
      quality: 0.5,
      cropping: false,
    }).then(img => {
      console.log('img', img);
      setImage(img.path);
    });
  };

  // const onGallery = () => {
  //   ImagePicker.openPicker({
  //     mediaType: 'video',
  //   }).then(vid => {
  //     setVideo(vid);
  //   });
  // };

  return (
    <WrapperContainer style={{padding: moderateScale(12)}}>
      {loadprogg ? (
        <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
          <Text
            style={{
              width: width * 0.8,
              textAlign: 'center',
              color: colors.whiteColor,
              fontFamily: fontFamily.semiBold,
              fontSize: textScale(14),
              padding: moderateScale(8),
            }}>
            Please Wait While We are Compressing your Video ...
          </Text>
          <Text
            style={{
              textAlign: 'center',
              color: colors.themeColor,
              fontFamily: fontFamily.semiBold,
              fontSize: textScale(14),
            }}>
            {progress} %
          </Text>
        </View>
      ) : (
        <View>
          <HeaderComp
            title={'Create Upcoming Live'}
            back
            settings
            onPressSettings={() => navigation.navigate('settings')}
            onPress={() => navigation.goBack()}
          />
          {/* <KeyboardAvoidingView
        style={{flex: 1, marginTop: moderateScale(14)}}
        behavior={Platform.OS === 'ios' ? 'padding' : {}}>
        <ScrollView keyboardShouldPersistTaps={'always'}>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}> */}
          <View>
            <View
              style={{
                paddingHorizontal: moderateScale(10),
                marginTop: moderateScale(8),
              }}>
              <Text style={styles.label}>Genres</Text>
            </View>

            <Dropdown
              style={[
                styles.dropdown,
                // isFocus && {
                //   borderColor: colors.themeColor,
                //   borderWidth: 1.5,
                // },
              ]}
              placeholderStyle={styles.placeholderStyle}
              selectedTextStyle={styles.selectedTextStyle}
              inputSearchStyle={styles.inputSearchStyle}
              itemTextStyle={styles.itemTextStyle}
              containerStyle={styles.containerStyle}
              activeColor={styles.activeColor}
              iconStyle={styles.iconStyle}
              data={category}
              maxHeight={200}
              labelField="name"
              valueField="name"
              // search
              // searchPlaceholder="Search..."
              placeholder={!isFocus ? 'Select Your Genre' : '...'}
              value={value}
              onFocus={() => setIsFocus(true)}
              onBlur={() => setIsFocus(false)}
              onChange={item => {
                setValue(item);
                setIsFocus(false);
              }}
            />
            <View
              style={{
                paddingHorizontal: moderateScale(10),
              }}>
              <Text style={styles.label}>
                Tags <Text style={{color: colors.gray1}}>(Only 5 Tags)</Text>
              </Text>
            </View>
            <InputComp
              placeholder={'Write Your Tags'}
              onSubmitEditing={handleSave}
              value={inputs.tags}
              returnKeyType="done"
              onChangeText={text => handleOnchange(text, 'tags')}
              height={moderateScale(40)}

              // maxLength={10}
            />
            {/* {inputs.tags.length > 0 && (
                <TouchableOpacity onPress={handleSave}>
                  <Text style={[styles.label, {color: colors.themeColor}]}>
                    Save
                  </Text>
                </TouchableOpacity>
              )} */}

            <ScrollView horizontal>
              {tags.map((tag, index) => (
                <View key={index}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      borderWidth: 1,
                      borderColor: colors.themeColor,
                      borderRadius: moderateScale(16),
                      marginRight: 5,
                      marginBottom: moderateScale(8),
                    }}>
                    <Icons
                      name="close"
                      size={18}
                      color={colors.whiteColor}
                      onPress={() => handleDelete(index)}
                    />
                    <Text key={index} style={styles.tag}>
                      {tag}
                    </Text>
                  </View>
                </View>
              ))}
            </ScrollView>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: moderateScale(8),
              }}>
              <View>
                <Text style={styles.label}>
                  Date <Text style={{color: colors.gray1}}>(YYYY/MM/DD)</Text>
                </Text>
                <TouchableOpacity onPress={handleOnPressStartDate}>
                  <View
                    style={{
                      height: moderateScale(35),
                      width: width / 2.3,
                      borderWidth: 1,
                      borderColor: colors.gray1,
                      borderRadius: moderateScale(10),
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}>
                    <Text style={styles.textStyle}>
                      {selectedStartDate === ''
                        ? 'Add Date'
                        : selectedStartDate}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
              <View>
                <Text style={styles.label}>Time</Text>
                <TouchableOpacity onPress={showDatePicker}>
                  <View
                    style={{
                      height: moderateScale(35),
                      width: width / 2.3,
                      borderWidth: 1,
                      borderColor: colors.gray1,
                      borderRadius: moderateScale(10),
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}>
                    <Text style={styles.textStyle}>
                      {time === '' ? 'Add Time' : time}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
            <View
              style={{
                paddingHorizontal: moderateScale(10),
              }}>
              <Text style={styles.label}>
                Gift <Text style={{color: colors.gray1}}>(Optional)</Text>
              </Text>
            </View>

            <Dropdown
              style={[
                styles.dropdown,
                // isFocus && {
                //   borderColor: colors.themeColor,
                //   borderWidth: 1.5,
                // },
              ]}
              placeholderStyle={styles.placeholderStyle}
              selectedTextStyle={styles.selectedTextStyle}
              inputSearchStyle={styles.inputSearchStyle}
              itemTextStyle={styles.itemTextStyle}
              containerStyle={styles.containerStyle}
              activeColor={styles.activeColor}
              iconStyle={styles.iconStyle}
              data={gift}
              maxHeight={200}
              labelField="name"
              valueField="_id"
              // search
              // searchPlaceholder="Search..."
              placeholder={!isFocus1 ? 'Select Gift Item' : '...'}
              value={value1}
              onFocus={() => setIsFocus1(true)}
              onBlur={() => setIsFocus1(false)}
              onChange={item => {
                setValue1(item);
                setIsFocus1(false);
              }}
            />

            {/* <View
              style={{
                paddingHorizontal: moderateScale(10),
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: moderateScale(4),
              }}>
              <Text style={[styles.label, {marginTop: moderateScale(4)}]}>
                Event Type :
              </Text>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                }}>
                <TouchableOpacity
                  onPress={() => setType('Paid')}
                  style={{flexDirection: 'row', alignItems: 'center'}}>
                  <Icons
                    name={
                      payType === 'Paid'
                        ? 'radio-button-on'
                        : 'radio-button-off'
                    }
                    size={20}
                    color={colors.whiteColor}
                  />
                  <Text
                    style={{
                      color: colors.whiteColor,
                      marginLeft: moderateScale(8),
                      marginRight: moderateScale(18),
                    }}>
                    Paid
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setType('Free')}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}>
                  <Icons
                    name={
                      payType === 'Free'
                        ? 'radio-button-on'
                        : 'radio-button-off'
                    }
                    size={20}
                    color={colors.whiteColor}
                  />
                  <Text
                    style={{
                      color: colors.whiteColor,
                      marginLeft: moderateScale(8),
                    }}>
                    Free
                  </Text>
                </TouchableOpacity>
              </View>
            </View> */}
            {video !== null && (
              <View
                style={{
                  alignItems: 'center',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                }}>
                {image !== null ? (
                  <Image
                    source={{uri: image}}
                    style={{
                      width: width * 0.425,
                      height: moderateScale(100),
                      borderRadius: moderateScale(12),
                      borderWidth: 1.5,
                      borderColor: colors.themeColor,
                    }}
                    resizeMode="contain"
                  />
                ) : (
                  <View>
                    <View
                      style={{
                        backgroundColor: colors.whiteColorOpacity20,
                        width: width * 0.425,
                        height: moderateScale(100),
                        borderRadius: moderateScale(12),
                        borderWidth: 1.5,
                        borderColor: colors.themeColor,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                      <Icons
                        name="image-outline"
                        color={colors.whiteColor}
                        size={32}
                      />
                    </View>
                  </View>
                )}
                <View>
                  <TouchableOpacity
                    // onPress={() => navigation.navigate('cover', {video: video})}
                    onPress={
                      Platform.OS === 'ios' ? onPressLibrary : onPressLibrary1
                    }
                    style={{
                      backgroundColor: colors.themeColor,
                      borderRadius: moderateScale(8),
                      width: width * 0.45,
                      padding: 6,
                    }}>
                    <Text
                      style={{
                        color: colors.whiteColor,
                        fontFamily: fontFamily.semiBold,
                        fontSize: textScale(14),
                        textAlign: 'center',
                      }}>
                      {image !== null
                        ? 'Change Cover Image'
                        : 'Choose Cover Image'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <TouchableOpacity
              // onPress={Platform.OS === 'ios' ? onPressLibrary : onPressLibrary1}
              onPress={handleSelectAndEditVideo}
              style={{
                paddingHorizontal: moderateScale(24),
                marginTop: moderateScale(8),
                marginBottom: moderateScale(8),
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: moderateScale(7),
                  backgroundColor: colors.blackColor,
                  borderWidth: 1,
                  borderColor: colors.themeColor,
                  borderRadius: moderateScale(10),
                  justifyContent: 'center',
                }}>
                <RecordIcon />
                <Text
                  style={{
                    textAlign: 'center',
                    fontFamily: fontFamily.semiBold,
                    fontSize: textScale(14),
                    color: colors.whiteColor,
                    marginLeft: moderateScale(8),
                  }}>
                  {video !== null ? 'Change Promo Video' : 'Upload Promo Video'}
                </Text>
              </View>
            </TouchableOpacity>

            <Modal
              animationType="slide"
              transparent={true}
              visible={openStartDatePicker}>
              <View style={styles.centeredView}>
                <View style={styles.modalView}>
                  <DatePicker
                    mode="calendar"
                    // minimumDate={startDate}
                    minimumDate={startDate}
                    // maximumDate="2020-07-25"
                    selected={startedDate}
                    onDateChanged={handleChangeStartDate}
                    onSelectedChange={date => setSelectedStartDate(date)}
                    options={{
                      backgroundColor: '#1C1C1E',
                      textHeaderColor: '#FF453A',
                      textDefaultColor: '#FFFFFF',
                      selectedTextColor: '#FFF',
                      mainColor: '#FF453A',
                      textSecondaryColor: '#FFFFFF',
                      borderColor: 'rgba(122, 146, 165, 0.1)',
                    }}
                  />

                  <TouchableOpacity onPress={handleOnPressStartDate}>
                    <Text style={{color: 'white'}}>Done</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>
            <DateTimePickerModal
              isVisible={isDatePickerVisible}
              mode="time"
              onConfirm={handleConfirm}
              onCancel={hideDatePicker}
            />
          </View>
          {/* </TouchableWithoutFeedback>
        </ScrollView>
      </KeyboardAvoidingView> */}
          <HideWithKeyboard>
            <View
              style={{
                paddingHorizontal: moderateScale(38),
                // flex: 1,
                justifyContent: 'flex-end',
                marginBottom: bottomTabBarHeight + moderateScale(24),
              }}>
              {/* <TouchableOpacity onPress={onPressPreview}>
            <Text
              style={{
                textAlign: 'center',
                fontFamily: fontFamily.semiBold,
                fontSize: textScale(14),
                color: colors.whiteColor,
                marginBottom: moderateScale(16),
              }}>
              Preview
            </Text>
          </TouchableOpacity> */}
              {video !== null && (
                <ButtonComp
                  title="Post"
                  onPress={onValidate}
                  isLoading={loading}
                  disabled={loading}
                  height={moderateScale(35)}
                />
              )}
            </View>
          </HideWithKeyboard>
        </View>
      )}
    </WrapperContainer>
  );
};

export default UpcomingLiveScreen;

const styles = StyleSheet.create({
  label: {
    fontFamily: fontFamily.semiBold,
    fontSize: textScale(14),
    color: colors.whiteColor,
    marginBottom: moderateScale(8),
    // marginTop: moderateScale(12),
  },
  dropdown: {
    height: moderateScale(37),
    borderColor: colors.gray1,
    borderWidth: 1,
    borderRadius: moderateScale(8),
    paddingHorizontal: 8,
    marginBottom: moderateScale(8),
  },
  placeholderStyle: {
    fontSize: 16,
    color: colors.whiteColor,
  },
  selectedTextStyle: {
    fontSize: 16,
    color: colors.whiteColor,
  },
  itemTextStyle: {
    fontSize: 16,
    color: colors.whiteColor,
  },
  inputSearchStyle: {
    fontSize: 16,
    color: colors.whiteColor,
  },
  containerStyle: {
    backgroundColor: colors.blackColor,
  },
  iconStyle: {
    width: moderateScale(30),
    height: moderateScale(30),
  },

  activeColor: {
    backgroundColor: colors.blackColor,
  },

  tag: {
    fontFamily: fontFamily.medium,
    fontSize: textScale(14),
    color: colors.whiteColor,
    paddingHorizontal: moderateScale(12),
    textTransform: 'capitalize',
  },
  textStyle: {
    fontFamily: fontFamily.semiBold,
    fontSize: textScale(14),
    color: colors.whiteColor,
    // marginBottom: moderateScale(12),
  },
  centeredView: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalView: {
    margin: 20,
    backgroundColor: '#1C1C1E',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    padding: 35,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  // icon: {
  //   marginRight: 5,
  // },

  selectedStyle: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 14,
    backgroundColor: 'white',
    shadowColor: '#000',
    marginTop: 8,
    marginRight: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,

    elevation: 2,
  },
  textSelectedStyle: {
    marginRight: 5,
    fontSize: 16,
    color: colors.blackColor,
  },

  item: {
    padding: 17,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
