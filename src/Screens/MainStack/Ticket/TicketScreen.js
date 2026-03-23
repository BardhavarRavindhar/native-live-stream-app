import {
  Alert,
  BackHandler,
  Image,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import {moderateScale, textScale, width} from '../../../styles/responsiveSize';
import colors from '../../../styles/colors';
import Icon from 'react-native-vector-icons/Ionicons';
import Icons from 'react-native-vector-icons/MaterialIcons';
import ShareIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import fontFamily from '../../../styles/fontFamily';
import RoyalTicket from '../../../assets/svgs/royalTicket.svg';
import BasicTicket from '../../../assets/svgs/basicTicket.svg';
import VipTicket from '../../../assets/svgs/vipTicket.svg';
import Add from '../../../assets/svgs/add.svg';
import Subtract from '../../../assets/svgs/subtract.svg';
import {ButtonComp} from '../../../components/ButtonComp';
import FastImageComp from '../../../components/FastImageComp';
import ModalComp from '../../../components/ModalComp';
import {personUrl} from '../../../utils/config';
import axiosInstance from '../../../utils/axiosInstance';
import {showError, showSucess} from '../../../utils/helperFunctions';
import {useSelector} from 'react-redux';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import LoginFirst from '../../../components/LoginFirst';
import {useStripe} from '@stripe/stripe-react-native';
import {EPermissionTypes} from '../CameraScanner/constants';
import {usePermissions} from '../../../utils/Permission';
import {RESULTS} from 'react-native-permissions';
import {goToSettings} from '../CameraScanner/helpers';
import {CameraScanner} from '../CameraScanner/CameraScanner';
import {Camera} from 'react-native-vision-camera';
const imgUrl = '../../../assets/images/jamrack.png';

const TicketScreen = () => {
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  // const {askPermissions} = usePermissions(EPermissionTypes.CAMERA);
  const [cameraShown, setCameraShown] = useState(false);
  const {initPaymentSheet, presentPaymentSheet} = useStripe();
  const initialQuantities = {
    royalTicket: {quantity: 0, price: 100, totalPrice: 0},
    vipTicket: {quantity: 0, price: 4, totalPrice: 0},
    basicTicket: {quantity: 0, price: 2, totalPrice: 0},
  };

  const [showPassModal, setShowPassModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const userData = useSelector(state => state.auth.userData);
  const [totalPrice, setTotalPrice] = useState(0);
  const [getTickets, setAllTickets] = useState(undefined);
  const [quantities, setQuantities] = useState(initialQuantities);

  const UnorderedList = ({texts}) => {
    return (
      <Column>
        {texts.map((t, index) => (
          <Row key={index}>
            <Column
              style={{
                alignSelf: 'flex-start',
                justifyContent: 'flex-start',
                marginRight: moderateScale(8),
                transform: [{scale: 2}],
              }}>
              <Text
                style={{
                  alignSelf: 'flex-start',
                  justifyContent: 'flex-start',
                  color: 'black',

                  // marginLeft: moderateScale(6),
                }}>
                {'\u2022'}
              </Text>
            </Column>
            <Column>
              <Text
                style={{
                  fontFamily: fontFamily.regular,
                  fontSize: textScale(12),
                  color: colors.blackColor,
                  width: moderateScale(110),
                }}>
                {t?.title}
              </Text>
            </Column>
          </Row>
        ))}
      </Column>
    );
  };

  const Column = ({children, style}) => {
    return (
      <View style={[{display: 'flex', flexDirection: 'column'}, style]}>
        {children}
      </View>
    );
  };

  const Row = ({children, style}) => {
    return (
      <View style={[{display: 'flex', flexDirection: 'row'}, style]}>
        {children}
      </View>
    );
  };

  const TextsRoyal = [
    {
      title: 'Live Performance',
      _id: 1,
    },
    {
      title: 'Invite 6 friend (limit)',
      _id: 2,
    },
    {
      title: 'Gift (shirts,caps etc)',
      _id: 3,
    },
  ];

  const TextsVip = [
    {
      title: 'Live Performance',
      _id: 1,
    },
    {
      title: 'Invite 4 friend (limit)',
      _id: 2,
    },
  ];

  const TextsBasic = [
    {
      title: 'Live Performance',
      _id: 1,
    },
    {
      title: 'Invite 2 friend (limit)',
      _id: 2,
    },
  ];

  // useEffect(() => {
  //   async function getPermission() {
  //     const permission = await Camera.requestCameraPermission();
  //     console.log(`Camera permission status: ${permission}`);
  //     if (permission === 'denied') await Linking.openSettings();
  //   }
  //   getPermission();
  // }, []);

  const takePermissions = async () => {
    if (userData === undefined) {
      showError('Please Login To Scan Tickets');
      return;
    }
    const permission = await Camera.requestCameraPermission();
    console.log('permission', permission);

    if (permission === 'denied') {
      Alert.alert(
        'Permission Denied',
        'Please give permission from settings to continue using camera.',
        [
          {
            text: 'Cancel',
            onPress: () => console.log('Cancel Pressed'),
            style: 'cancel',
          },
          {text: 'Go To Settings', onPress: () => goToSettings()},
        ],
      );
    }
    if (permission === 'granted') {
      setCameraShown(true);
    }

    // const status = await Camera.requestCameraPermission();
    // setCameraShown(status !== 'denied');

    // askPermissions()
    //   .then(response => {
    //     //permission given for camera
    //     if (
    //       response.type === RESULTS.LIMITED ||
    //       response.type === RESULTS.GRANTED
    //     ) {
    //       setCameraShown(true);
    //     }
    //   })
    //   .catch(error => {
    //     if ('isError' in error && error.isError) {
    //       Alert.alert(
    //         error.errorMessage ||
    //           'Something went wrong while taking camera permission',
    //       );
    //     }
    //     if ('type' in error) {
    //       if (error.type === RESULTS.UNAVAILABLE) {
    //         Alert.alert('This feature is not supported on this device');
    //       } else if (
    //         error.type === RESULTS.BLOCKED ||
    //         error.type === RESULTS.DENIED
    //       ) {
    //         Alert.alert(
    //           'Permission Denied',
    //           'Please give permission from settings to continue using camera.',
    //           [
    //             {
    //               text: 'Cancel',
    //               onPress: () => console.log('Cancel Pressed'),
    //               style: 'cancel',
    //             },
    //             {text: 'Go To Settings', onPress: () => goToSettings()},
    //           ],
    //         );
    //       }
    //     }
    //   });
  };

  const handleReadCode = value => {
    console.log(value);
    shareTicketApi(value);
    setCameraShown(false);
  };

  const shareTicketApi = useCallback(
    data => {
      const payload = {
        ticketId: data,
        userId: userData?.data?._id,
      };

      console.log('payload', payload);

      axiosInstance
        .post('ticket/addSharingTicket', payload)
        .then(res => {
          if (res && res.data) {
            if (res.data.status) {
              console.log('res', res.data);
              totalTicketApi();
            }
          }
        })
        .catch(err => {
          if (err && err.response && err.response.data) {
            console.log('err', err.response.data);
            let errResp = err.response.data;
            showError(errResp.message);
          }
        });
      // .finally(() => {
      //   setLoading(false);
      // });
    },
    [totalTicketApi, userData?.data?._id],
  );

  const Increment = item => {
    let maxCount =
      item === 'royalTicket' ? 10 : item === 'vipTicket' ? 250 : 1000;
    setQuantities(prevItems => {
      const newQuantity =
        prevItems[item].quantity < maxCount
          ? prevItems[item].quantity + 1
          : prevItems[item].quantity;
      const newTotalPrice = newQuantity * prevItems[item].price;
      return {
        ...prevItems,
        [item]: {
          ...prevItems[item],
          quantity: newQuantity,
          totalPrice: newTotalPrice,
        },
      };
    });
  };

  const Decrement = item => {
    setQuantities(prevItems => {
      const newQuantity =
        prevItems[item].quantity > 0 ? prevItems[item].quantity - 1 : 0;
      const newTotalPrice = newQuantity * prevItems[item].price;
      return {
        ...prevItems,
        [item]: {
          ...prevItems[item],
          quantity: newQuantity,
          totalPrice: newTotalPrice,
        },
      };
    });
  };

  const calculateTotalPrice = () => {
    const total = Object.values(quantities).reduce(
      (total, item) => total + item.quantity * item.price,
      0,
    );
    setTotalPrice(total);
  };

  useEffect(() => {
    calculateTotalPrice();
  }, [quantities]);

  useEffect(() => {
    if (userData !== undefined) {
      totalTicketApi();
    } else {
      setAllTickets(undefined);
    }
  }, [userData, isFocused, totalTicketApi]);

  const totalTicketApi = useCallback(async () => {
    try {
      const res = await axiosInstance.get(
        `ticket/getAllTicketsByUser?userId=${userData?.data?._id}`,
      );
      if (res && res.data) {
        if (res?.data?.status) {
          setAllTickets(res.data.data);
        }
      }
    } catch (error) {
      //  console.log('Error fetching user details1:', error);
    }
  }, [userData?.data?._id]);

  const onPressBuyTicket = () => {
    if (userData !== undefined) {
      setShowPassModal(true);
    } else {
      navigation.navigate('loginfirst');
    }
  };

  const fetchPaymentSheetParams = async () => {
    setLoading(true);
    let payload = {
      amount: totalPrice,
      description: 'No Need',
      price: totalPrice,
      userId: userData.data._id,
      royalTicketNo: quantities.royalTicket.quantity,
      vipTicketNo: quantities.vipTicket.quantity,
      basicTicketNo: quantities.basicTicket.quantity,
    };
    console.log('payload', payload);

    try {
      const res = await axiosInstance.post(
        '/stripe/createPaymentIntent',
        payload,
      );

      if (res && res.data) {
        let resp = res.data.data;
        console.log('resp', resp);
        let paymentIntent = resp.paymentIntent.client_secret;
        let paymentId = resp.paymentIntent.id;
        let ticketId = resp.ticketId;

        return {
          paymentIntent,
          paymentId,
          ticketId,
        };
      } else {
        throw new Error('No data received from server');
      }
    } catch (err) {
      if (err && err.response && err.response.data) {
        console.log('Error:', err.response.data);
      } else {
        console.log('Error:', err.message);
      }
      return null;
    }
  };

  const initializePaymentSheet = async () => {
    if (userData !== undefined) {
      const {paymentIntent, paymentId, ticketId} =
        await fetchPaymentSheetParams();

      const {error} = await initPaymentSheet({
        merchantDisplayName: 'Maccoy',
        // customerId: customer,
        paymentIntentClientSecret: paymentIntent,
        returnURL: 'jamRack://stripe-redirect',
        // Set `allowsDelayedPaymentMethods` to true if your business can handle payment
        //methods that complete payment after a delay, like SEPA Debit and Sofort.
        // allowsDelayedPaymentMethods: true,
        // defaultBillingDetails: {
        //   name: 'Jane Doe',
        // },
      });

      if (!error) {
        console.log('error', error);

        setLoading(true);
        openPaymentSheet(paymentId, ticketId);
      } else {
        console.log('ERROR', error);
      }
    } else {
      setShowPassModal(false);
      navigation.navigate('loginfirst');
    }
  };

  const openPaymentSheet = async (pId, tId) => {
    const {error} = await presentPaymentSheet();
    setLoading(false);
    if (error) {
      if (error.code === 'Canceled') {
        setShowPassModal(false);
        showError(error.message);
      } else {
        onSuccessOrder(pId, tId);
      }
    } else {
      onSuccessOrder(pId, tId);
    }
  };

  const onHandleTicketShare = useCallback(
    val => {
      if (userData === undefined) {
        showError('Please Login To Share TIckets');
        return;
      }
      navigation.navigate('purticket', {val});
    },
    [navigation, userData],
  );

  const onSuccessOrder = async (v1, v2) => {
    let payload = {
      paymentId: v1,
      ticketId: v2,
    };

    try {
      const res = await axiosInstance.post(
        '/stripe/checkPaymentStatus',
        payload,
      );

      if (res && res.data) {
        let resp = res.data;
        showSucess(resp.message);
        setQuantities(initialQuantities);
        setShowPassModal(false);
        totalTicketApi();
      } else {
        throw new Error('No data received from server');
      }
    } catch (err) {
      if (err && err.response && err.response.data) {
        console.log('Error:', err.response.data);
      } else {
        console.log('Error:', err.message);
      }
    }
  };
  return (
    <WrapperContainer>
      {!userData !== undefined ? (
        <>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              // justifyContent: 'space-between',
              marginTop: moderateScale(12),
              paddingHorizontal: moderateScale(12),
            }}>
            <TouchableOpacity
              onPress={() => navigation.navigate('performance')}>
              <Image
                source={require(imgUrl)}
                style={{
                  width: moderateScale(44),
                  height: moderateScale(44),
                }}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <Text
              style={{
                color: colors.whiteColor,
                fontFamily: fontFamily.semiBold,
                fontSize: textScale(20),
                textTransform: 'capitalize',
                marginLeft: moderateScale(10),
              }}>
              Ticket
            </Text>
            <TouchableOpacity
              onPress={takePermissions}
              style={{flex: 1, flexDirection: 'row', alignItems: 'center'}}>
              <View
                style={{
                  position: 'absolute',
                  zIndex: 10,
                  right: moderateScale(0),
                }}>
                <Icons
                  name="qr-code-scanner"
                  color={colors.whiteColor}
                  size={32}
                />
              </View>
            </TouchableOpacity>
          </View>
          {/* <View style={{paddingHorizontal: moderateScale(12)}}>
            <Text style={[styles.labelStyle, {marginTop: moderateScale(16)}]}>
              Ticket
            </Text>
          </View> */}
          <View
            style={{
              borderWidth: 1,
              borderColor: colors.themeColor,
              borderRadius: moderateScale(12),
              padding: moderateScale(8),
              margin: moderateScale(12),
            }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-around',

                marginBottom: moderateScale(8),
              }}>
              <RoyalTicket />
              <View
                style={{
                  position: 'absolute',
                  padding: moderateScale(6),
                  marginLeft: moderateScale(10),
                  // bottom: 0,
                  left: 0,
                  // top: 0,
                }}>
                <Text style={styles.textStyle}>ROYAL TICKET</Text>
                <UnorderedList texts={TextsRoyal} />

                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    // borderWidth: 1,
                    // borderColor: colors.blackColor,
                    borderRadius: moderateScale(6),
                    // marginRight: moderateScale(10),
                  }}>
                  <Text style={[styles.textStyle, {fontSize: textScale(14)}]}>
                    Tickets :
                  </Text>

                  <View
                    style={{
                      backgroundColor: '#BB8A01',
                    }}>
                    <Text
                      style={{
                        fontSize: textScale(12),
                        fontFamily: fontFamily.bold,
                        color: colors.whiteColor,
                        borderWidth: 1,
                        borderRadius: moderateScale(4),
                        paddingHorizontal: moderateScale(6),
                      }}>
                      {getTickets !== undefined ? getTickets.royalTicketNo : 0}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => onHandleTicketShare('Royal')}>
                    <ShareIcon
                      name="share-circle"
                      size={24}
                      color={'#BB8A01'}
                      style={{marginLeft: moderateScale(8)}}
                    />
                  </TouchableOpacity>
                </View>
                <View
                  style={{
                    position: 'absolute',
                    right:
                      Platform.OS === 'ios'
                        ? moderateScale(-70)
                        : moderateScale(-75),
                    top: '35%',
                  }}>
                  <View style={{alignItems: 'center'}}>
                    <Text style={styles.textStyle1}>Price </Text>
                    <View style={{backgroundColor: '#BB8A01'}}>
                      <Text
                        style={{
                          fontSize: textScale(14),
                          fontFamily: fontFamily.bold,
                          color: colors.whiteColor,
                          borderWidth: 1,
                          borderRadius: moderateScale(4),
                          paddingHorizontal: moderateScale(6),
                        }}>
                        $100
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  padding: moderateScale(4),
                  backgroundColor: colors.whiteColor,
                  borderRadius: moderateScale(4),
                  borderWidth: 1,
                  borderColor: colors.themeColor,
                }}>
                <TouchableOpacity
                  onPress={() => Decrement('royalTicket')}
                  style={{justifyContent: 'center', paddingHorizontal: 2}}>
                  <Subtract />
                </TouchableOpacity>
                <Text style={styles.btnTextStyle}>
                  {quantities.royalTicket.quantity}
                </Text>
                <TouchableOpacity
                  onPress={() => Increment('royalTicket')}
                  style={{justifyContent: 'center', paddingHorizontal: 2}}>
                  <Add />
                </TouchableOpacity>
              </View>
            </View>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-around',
                marginBottom: moderateScale(8),
              }}>
              <VipTicket />
              <View
                style={{
                  position: 'absolute',
                  padding: moderateScale(6),
                  marginLeft: moderateScale(10),
                  // bottom: 0,
                  left: 0,
                  // top: 0,
                }}>
                <Text style={styles.textStyle}>VIP TICKET</Text>
                <UnorderedList texts={TextsVip} />

                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    // borderWidth: 1,
                    // borderColor: colors.blackColor,
                    borderRadius: moderateScale(6),
                    // marginRight: moderateScale(10),
                  }}>
                  <Text style={[styles.textStyle, {fontSize: textScale(14)}]}>
                    Tickets :
                  </Text>

                  <View style={{backgroundColor: '#6E6E6E'}}>
                    <Text
                      style={{
                        fontSize: textScale(12),
                        fontFamily: fontFamily.bold,
                        color: colors.whiteColor,
                        borderWidth: 1,
                        borderRadius: moderateScale(4),
                        paddingHorizontal: moderateScale(6),
                      }}>
                      {getTickets !== undefined ? getTickets.vipTicketNo : 0}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => onHandleTicketShare('Vip')}>
                    <ShareIcon
                      name="share-circle"
                      size={24}
                      color={'#6E6E6E'}
                      style={{marginLeft: moderateScale(8)}}
                    />
                  </TouchableOpacity>
                </View>
                <View
                  style={{
                    position: 'absolute',
                    right:
                      Platform.OS === 'ios'
                        ? moderateScale(-70)
                        : moderateScale(-75),
                    top: '35%',
                  }}>
                  <View style={{alignItems: 'center'}}>
                    <Text style={styles.textStyle1}>Price </Text>
                    <View style={{backgroundColor: '#6E6E6E'}}>
                      <Text
                        style={{
                          fontSize: textScale(14),
                          fontFamily: fontFamily.bold,
                          color: colors.whiteColor,
                          borderWidth: 1,
                          borderRadius: moderateScale(4),
                          paddingHorizontal: moderateScale(6),
                        }}>
                        $4
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  padding: moderateScale(4),
                  backgroundColor: colors.whiteColor,
                  borderRadius: moderateScale(4),
                  borderWidth: 1,
                  borderColor: colors.themeColor,
                }}>
                <TouchableOpacity
                  onPress={() => Decrement('vipTicket')}
                  style={{justifyContent: 'center', paddingHorizontal: 2}}>
                  <Subtract />
                </TouchableOpacity>
                <Text style={styles.btnTextStyle}>
                  {quantities.vipTicket.quantity}
                </Text>
                <TouchableOpacity
                  onPress={() => Increment('vipTicket')}
                  style={{justifyContent: 'center', paddingHorizontal: 2}}>
                  <Add />
                </TouchableOpacity>
              </View>
            </View>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-around',
              }}>
              <BasicTicket />
              <View
                style={{
                  position: 'absolute',
                  padding: moderateScale(6),
                  marginLeft: moderateScale(10),
                  // bottom: 0,
                  left: 0,
                  // top: 0,
                }}>
                <Text style={styles.textStyle}>BASIC TICKET</Text>
                <UnorderedList texts={TextsBasic} />

                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    // borderWidth: 1,
                    // borderColor: colors.blackColor,
                    borderRadius: moderateScale(6),
                    // marginRight: moderateScale(10),
                  }}>
                  <Text style={[styles.textStyle, {fontSize: textScale(14)}]}>
                    Tickets :
                  </Text>

                  <View style={{backgroundColor: '#B2643D'}}>
                    <Text
                      style={{
                        fontSize: textScale(12),
                        fontFamily: fontFamily.bold,
                        color: colors.whiteColor,
                        borderWidth: 1,
                        borderRadius: moderateScale(4),
                        paddingHorizontal: moderateScale(6),
                      }}>
                      {getTickets !== undefined ? getTickets.basicTicketNo : 0}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => onHandleTicketShare('Basic')}>
                    <ShareIcon
                      name="share-circle"
                      size={24}
                      color={'#B2643D'}
                      style={{marginLeft: moderateScale(8)}}
                    />
                  </TouchableOpacity>
                </View>
                <View
                  style={{
                    position: 'absolute',
                    right:
                      Platform.OS === 'ios'
                        ? moderateScale(-70)
                        : moderateScale(-75),
                    top: '35%',
                  }}>
                  <View style={{alignItems: 'center'}}>
                    <Text style={styles.textStyle1}>Price </Text>
                    <View style={{backgroundColor: '#B2643D'}}>
                      <Text
                        style={{
                          fontSize: textScale(14),
                          fontFamily: fontFamily.bold,
                          color: colors.whiteColor,
                          borderWidth: 1,
                          borderRadius: moderateScale(4),
                          paddingHorizontal: moderateScale(6),
                        }}>
                        $2
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  padding: moderateScale(4),
                  backgroundColor: colors.whiteColor,
                  borderRadius: moderateScale(4),
                  borderWidth: 1,
                  borderColor: colors.themeColor,
                }}>
                <TouchableOpacity
                  onPress={() => Decrement('basicTicket')}
                  style={{justifyContent: 'center', paddingHorizontal: 2}}>
                  <Subtract />
                </TouchableOpacity>
                <Text style={styles.btnTextStyle}>
                  {quantities.basicTicket.quantity}
                </Text>
                <TouchableOpacity
                  onPress={() => Increment('basicTicket')}
                  style={{justifyContent: 'center', paddingHorizontal: 2}}>
                  <Add />
                </TouchableOpacity>
              </View>
            </View>
          </View>
          {/* <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-around',
              gap: moderateScale(32),
              borderWidth: 1,
              borderColor: colors.themeColor,
              borderRadius: moderateScale(12),
              padding: moderateScale(8),
              margin: moderateScale(12),
              //  marginTop: moderateScale(12),
            }}>
            <Text style={[styles.textStyle, {color: colors.whiteColor}]}>
              Total
            </Text>
            <Text style={[styles.textStyle, {color: colors.whiteColor}]}>
              $ {totalPrice}
            </Text>
          </View> */}

          {/* {totalPrice !== 0 && ( */}
          <View
            style={{
              marginHorizontal: moderateScale(52),
              // marginTop: moderateScale(12),
            }}>
            <ButtonComp
              title={
                totalPrice !== 0 ? `Total : $ ${totalPrice}` : 'Buy Ticket'
              }
              height={moderateScale(37)}
              isLoading={loading}
              onPress={() => onPressBuyTicket()}
            />
          </View>
          {/* )} */}
          {/* <TouchableOpacity
            onPress={() => setShowPassModal(true)}
            activeOpacity={0.7}
            style={{
              borderWidth: 1,
              borderColor: colors.whiteColor,
              borderTopLeftRadius: moderateScale(40),
              borderTopRightRadius: moderateScale(40),
              borderBlockEndColor: colors.blackColor,
              backgroundColor: colors.blackColor,
              flex: 1,
              marginTop: moderateScale(14),
            }}>
            <View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingHorizontal: moderateScale(24),
                  marginTop: moderateScale(12),
                }}>
                <Text style={[styles.textStyle, {color: colors.themeColor}]}>
                  Summary
                </Text>
                <Icons
                  name="keyboard-arrow-down"
                  color={colors.whiteColor}
                  size={28}
                />
              </View>
            </View>
          </TouchableOpacity> */}
          <ModalComp
            key={'2'}
            animationIn="fadeInUp"
            animationOut="fadeOut"
            isVisible={showPassModal}
            hasBackdrop={true}
            backdropOpacity={0.8}
            backdropColor={'rgba(0, 0, 0, 0.8)'}
            // onBackdropPress={() => setShowPassModal(false)}
            style={{margin: 0, justifyContent: 'flex-end'}}
            avoidKeyboard>
            <View
              style={{
                ...styles.modalStyle,
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                borderWidth: 1,
                borderTopLeftRadius: moderateScale(32),
                borderTopRightRadius: moderateScale(32),
                borderColor: colors.whiteColor,
                borderBlockEndColor: colors.blackColor,
              }}>
              <View style={{alignItems: 'center'}}>
                <View
                  style={{
                    position: 'absolute',
                    top: moderateScale(-45),
                    alignSelf: 'center',
                  }}>
                  <Icon
                    name="close-circle"
                    color={colors.themeColor}
                    size={34}
                    onPress={() => setShowPassModal(false)}
                  />
                </View>
                <View
                  style={{
                    position: 'absolute',
                    left: moderateScale(0),
                    top: moderateScale(12),
                    paddingHorizontal: moderateScale(18),
                  }}>
                  <Text
                    style={{
                      fontFamily: fontFamily.semiBold,
                      fontSize: textScale(18),
                      color: colors.themeColor,
                    }}>
                    Summary
                  </Text>
                </View>
              </View>
              <View
                style={{
                  marginTop: moderateScale(32),
                  padding: moderateScale(14),
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                <Text style={styles.nameStyle}>Royal Ticket</Text>
                <View
                  style={{
                    flexDirection: 'row',
                    padding: moderateScale(4),
                    backgroundColor: colors.whiteColor,
                    borderRadius: moderateScale(4),
                    borderWidth: 1,
                    borderColor: colors.themeColor,
                  }}>
                  <TouchableOpacity
                    onPress={() => Decrement('royalTicket')}
                    style={{justifyContent: 'center', paddingHorizontal: 2}}>
                    <Subtract />
                  </TouchableOpacity>
                  <Text style={styles.btnTextStyle}>
                    {quantities.royalTicket.quantity}
                  </Text>
                  <TouchableOpacity
                    onPress={() => Increment('royalTicket')}
                    style={{justifyContent: 'center', paddingHorizontal: 2}}>
                    <Add />
                  </TouchableOpacity>
                </View>
              </View>
              <View
                style={{
                  // marginTop: moderateScale(48),
                  paddingHorizontal: moderateScale(14),
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                <Text style={styles.price}>$100</Text>
                <Text style={styles.price}>
                  $ {quantities.royalTicket.totalPrice}
                </Text>
              </View>
              <View style={styles.lineStyle} />
              <View
                style={{
                  // marginTop: moderateScale(48),
                  padding: moderateScale(14),
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                <Text style={styles.nameStyle}>Vip Ticket</Text>
                <View
                  style={{
                    flexDirection: 'row',
                    padding: moderateScale(4),
                    backgroundColor: colors.whiteColor,
                    borderRadius: moderateScale(4),
                    borderWidth: 1,
                    borderColor: colors.themeColor,
                  }}>
                  <TouchableOpacity
                    onPress={() => Decrement('vipTicket')}
                    style={{justifyContent: 'center', paddingHorizontal: 2}}>
                    <Subtract />
                  </TouchableOpacity>
                  <Text style={styles.btnTextStyle}>
                    {quantities.vipTicket.quantity}
                  </Text>
                  <TouchableOpacity
                    onPress={() => Increment('vipTicket')}
                    style={{justifyContent: 'center', paddingHorizontal: 2}}>
                    <Add />
                  </TouchableOpacity>
                </View>
              </View>
              <View
                style={{
                  // marginTop: moderateScale(48),
                  paddingHorizontal: moderateScale(14),
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                <Text style={styles.price}>$4</Text>
                <Text style={styles.price}>
                  $ {quantities.vipTicket.totalPrice}
                </Text>
              </View>
              <View style={styles.lineStyle} />
              <View
                style={{
                  // marginTop: moderateScale(48),
                  padding: moderateScale(14),
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                <Text style={styles.nameStyle}>Basic Ticket</Text>

                <View
                  style={{
                    flexDirection: 'row',
                    padding: moderateScale(4),
                    backgroundColor: colors.whiteColor,
                    borderRadius: moderateScale(4),
                    borderWidth: 1,
                    borderColor: colors.themeColor,
                  }}>
                  <TouchableOpacity
                    onPress={() => Decrement('basicTicket')}
                    style={{justifyContent: 'center', paddingHorizontal: 2}}>
                    <Subtract />
                  </TouchableOpacity>
                  <Text style={styles.btnTextStyle}>
                    {quantities.basicTicket.quantity}
                  </Text>
                  <TouchableOpacity
                    onPress={() => Increment('basicTicket')}
                    style={{justifyContent: 'center', paddingHorizontal: 2}}>
                    <Add />
                  </TouchableOpacity>
                </View>
              </View>

              <View
                style={{
                  // marginTop: moderateScale(48),
                  paddingHorizontal: moderateScale(14),
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                <Text style={styles.price}>$2</Text>
                <Text style={styles.price}>
                  $ {quantities.basicTicket.totalPrice}
                </Text>
              </View>
              {/* {totalPrice > 0 && (
                <View
                  style={{
                    backgroundColor: 'rgba(18, 152, 38, 0.3)',
                    borderRadius: moderateScale(12),
                    margin: moderateScale(12),
                    padding: moderateScale(4),
                    paddingTop: moderateScale(12),
                    paddingBottom: moderateScale(12),
                  }}>
                  <View
                    style={{
                      paddingHorizontal: moderateScale(14),
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}>
                    <Text
                      style={[styles.price, {fontFamily: fontFamily.medium}]}>
                      Grand Total
                    </Text>
                    <Text style={styles.price}> $ {totalPrice}</Text>
                  </View>
                </View>
              )} */}
              {totalPrice > 0 && (
                <View
                  style={{
                    marginHorizontal: moderateScale(52),
                    marginTop: moderateScale(18),
                  }}>
                  <ButtonComp
                    disabled={loading}
                    title="Buy Ticket"
                    isLoading={loading}
                    height={moderateScale(40)}
                    onPress={() => initializePaymentSheet()}
                  />
                </View>
              )}
            </View>
          </ModalComp>
        </>
      ) : (
        <LoginFirst />
      )}
      {cameraShown && (
        <CameraScanner
          setIsCameraShown={setCameraShown}
          onReadCode={handleReadCode}
        />
      )}
    </WrapperContainer>
  );
};

export default TicketScreen;

const styles = StyleSheet.create({
  buttonContainer: {
    borderRadius: moderateScale(12),
    padding: moderateScale(10),
    backgroundColor: colors.themeColor,
  },

  nameStyle: {
    fontSize: textScale(16),
    fontFamily: fontFamily.semiBold,
    color: colors.whiteColor,
    textTransform: 'capitalize',
  },
  input1: {
    height: moderateScale(44),
    backgroundColor: colors.blackColor,
    borderRadius: moderateScale(12),
    padding: moderateScale(12),
    marginHorizontal: moderateScale(12),
    fontFamily: fontFamily.medium,
    fontSize: textScale(14),
  },
  price: {
    fontSize: textScale(14),
    fontFamily: fontFamily.bold,
    color: colors.whiteColor,
    borderRadius: moderateScale(4),
    paddingHorizontal: moderateScale(6),
  },
  placeStyle: {
    fontSize: textScale(12),
    fontFamily: fontFamily.regular,
    color: colors.whiteColor,
    textTransform: 'capitalize',
  },
  dateStyle: {
    fontSize: textScale(14),
    fontFamily: fontFamily.bold,
    color: colors.themeColor,
  },
  textStyle: {
    fontSize: textScale(14),
    fontFamily: fontFamily.bold,
    color: colors.blackColor,
    // textAlign: 'center',
    // textTransform: 'capitalize',
  },
  textStyle1: {
    fontSize: textScale(14),
    fontFamily: fontFamily.bold,
    color: colors.blackColor,
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  btnStyle: {
    padding: moderateScale(13),
    flex: 1,
    borderRadius: moderateScale(26),
  },
  modalStyle: {
    // minHeight: moderateScale(480),
    height: Platform.OS === 'ios' ? moderateScale(650) : moderateScale(640),
    borderTopRightRadius: moderateScale(8),
    borderTopLeftRadius: moderateScale(8),
    paddingBottom: moderateScale(12),
  },
  lineStyle: {
    borderBottomWidth: 0.7,
    borderBottomColor: '#129826',
    marginTop: moderateScale(10),
    marginBottom: moderateScale(10),
    margin: moderateScale(20),
  },
  btnTextStyle: {
    fontSize: textScale(14),
    fontFamily: fontFamily.bold,
    width: moderateScale(40),
    textAlign: 'center',
    color: colors.blackColor,
  },
  input: {
    height: moderateScale(42),
    backgroundColor: colors.blackColor,
    flex: 1,
    borderWidth: 1,
    borderColor: colors.themeColor,
    borderRadius: moderateScale(26),
    paddingLeft: moderateScale(34),
    fontSize: textScale(16),
    color: colors.whiteColor,
    fontFamily: fontFamily.medium,
    marginLeft: moderateScale(7),
    marginRight: moderateScale(7),
  },
  labelStyle: {
    fontFamily: fontFamily.semiBold,
    color: colors.whiteColor,
    fontSize: textScale(18),
  },
});
