import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  LayoutAnimation,
  Linking,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  UIManager,
  View,
} from 'react-native';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import {moderateScale, textScale, width} from '../../../styles/responsiveSize';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import Octicons from 'react-native-vector-icons/Octicons';
import colors from '../../../styles/colors';
import {Dropdown} from 'react-native-element-dropdown';
import fontFamily from '../../../styles/fontFamily';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import FastImageComp from '../../../components/FastImageComp';
import {CoverUrl, personUrl, videoUrl} from '../../../utils/config';
import ModalComp from '../../../components/ModalComp';
import {ButtonComp} from '../../../components/ButtonComp';
import axiosInstance from '../../../utils/axiosInstance';
import {useSelector} from 'react-redux';
import Loader from '../../../components/Loader';
import RNRestart from 'react-native-restart';
import moment from 'moment';
import momentTz from 'moment-timezone';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import {showError, showSucess} from '../../../utils/helperFunctions';
import TicketModalConfirm from '../../../components/TicketModal';
import TicketModalFailed from '../../../components/TicketModalFailed';
import CountryCodeDropdownPicker from 'react-native-dropdown-country-picker';
import InputComp from '../../../components/InputComp';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Congrats from '../../../assets/svgs/congo.svg';
import CancelModal from '../../../components/CancelModal';
import Video from 'react-native-video';
import NotFound from '../../../components/NotFound';
import {useStream} from '../LiveStreaming/context/StreamContext';
import socketManager from '../LiveStreaming/services/SocketManager';
import CardComp from '../../../components/CardComp';
import DeviceInfo from 'react-native-device-info';
const imgUrl = '../../../assets/images/jamrack.png';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}
let Retry_Count = 0;

const PerformanceScreen = () => {
  const navigation = useNavigation();
  const {
    setLocalStream,
    setMyId,
    setIsPastCreator,
    setPlatformCode,
    setLiveMainRoomName,
  } = useStream();
  const videoPlayer = useRef();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const [getTickets, setAllTickets] = useState(undefined);
  const [info, setInfo] = useState(undefined);
  const userData = useSelector(state => state.auth.userData);
  const bottomTabBarHeight = useBottomTabBarHeight();
  const [address, setAddress] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const [tabs, setTabs] = useState('1');
  const [isFocus, setIsFocus] = useState(false);
  const [value, setValue] = useState(null);
  const [showPassModal, setShowPassModal] = useState(false);
  const [content, setContent] = useState(undefined);
  const [modalDate, setModalDate] = useState(undefined);
  const [modalTime, setModalTime] = useState(undefined);
  const [showDDate, setShowDate] = useState(undefined);
  const [flagg, setFlag] = useState(false);
  const [isEvent, setIsEvent] = useState(false);
  const [edit, setEdit] = useState(false);
  const [showPassModalConfirm, setShowPassModalConfirm] = useState(false);
  const [showPassModalFailed, setShowPassModalFailed] = useState(false);
  const [showPassModalCancel, setShowPassModalCancel] = useState(false);
  const [expandedIndex, setExpandedIndex] = useState(null);

  const [showAddr, setShowAddr] = useState(false);
  const [lives, setUpcomingLives] = useState([]);
  const [inputs, setInputs] = useState({
    address: '',
    city: '',
    name: '',
    zip: '',
  });

  // console.log('userData', userData.data._id);

  const [show, setShow] = useState(false);
  const [selected, setSelected] = useState('+1');
  const [country, setCountry] = useState({name: 'United States'});
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState({});
  const [past, setPastLives] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadvideo, setLoadVideo] = useState(false);
  const [loadingpast, setLoadingPast] = useState(false);
  const [loadingLive, setLoadingLive] = useState([]);
  const [loadpast, setLoadPast] = useState([]);
  const [loadBook, setLoadBook] = useState(false);
  const [offset, setOffset] = useState(1);
  const [offsetpast, setOffsetPast] = useState(1);
  const [refreshingLive, setRefreshingLive] = useState(false);
  const [refreshingPast, setRefreshingPast] = useState(false);
  const [allDataFetched, setAllDataFetched] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const [allDataFetchedPast, setAllDataFetchedPast] = useState(false);
  const [toggle, setToggle] = useState('live');
  const [pagePast, setPagePast] = useState(1);
  const [hasMoreDataPast, setHasMoreDataPast] = useState(true);
  const [pagelive, setPageLive] = useState(1);
  const [hasMoreDataLive, setHasMoreDataLive] = useState(true);
  // useEffect(() => {
  //   initializePaymentSheet();
  // }, []);

  const handleOnchange = (text, input) => {
    setInputs(prevState => ({...prevState, [input]: text}));
  };

  const handleError = (error, input) => {
    setErrors(prevState => ({...prevState, [input]: error}));
  };

  const category = [{label: 'Small'}, {label: 'Medium'}, {label: 'Large'}];

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const onHandlePressVersion = () => {
    if (Platform.OS === 'ios') {
      Linking.openURL('https://apps.apple.com/us/app/JamRack/id6736929795');
    } else {
      Linking.openURL(
        'http://play.google.com/store/apps/details?id=com.jamrack',
      );
    }
  };

  const checkForAppUpdate = useCallback(async () => {
    const currentVersion = DeviceInfo.getVersion();
    const latestVersion = await fetchLatestVersion();

    if (currentVersion >= latestVersion) {
      // console.log('Work !');
    } else {
      Alert.alert(
        `Update Available  v${currentVersion}`,
        'A new version of the app is available. If Already Updated Press Restart !',
        [
          {
            text: 'Restart',
            style: 'cancel',
            onPress: () => RNRestart.restart(),
          },
          {
            text: 'Update',
            onPress: () => onHandlePressVersion(),
          },
        ],
      );
    }
  }, []);

  const fetchLatestVersion = async () => {
    const currentVersion = DeviceInfo.getVersion();
    try {
      const res = await axiosInstance.get('auth/findAppVersion');
      if (res && res.data) {
        let latVersion = '';
        let resp = res.data.data;
        latVersion =
          Platform.OS === 'ios' ? resp.iosAppVersion : resp.androidAppVersion;
        // console.log('latVersion', latVersion);
        return latVersion;
      }
    } catch (error) {
      console.log('Error', error);
      return currentVersion;
    }
  };

  const onPressOpenButton = value => {
    LayoutAnimation.configureNext({
      duration: 200,
      create: {
        type: LayoutAnimation.Types.easeInEaseOut,
        property: LayoutAnimation.Properties.scaleY,
      },
      update: {
        type: LayoutAnimation.Types.easeInEaseOut,
      },
    });
    setExpandedIndex(expandedIndex === value?.name ? null : value?.name);
  };

  const onRefreshLive = useCallback(async () => {
    setRefreshingLive(true);
    setPageLive(1);
    setHasMoreDataLive(true);
    setUpcomingLives([]);
    fetchUpcomingEvents(1).finally(() => setRefreshingLive(false));
  }, [fetchUpcomingEvents]);

  const fetchUpcomingEvents = useCallback(
    async pageNumber => {
      setLoading(true);
      try {
        const res = await axiosInstance.get(
          `content/upcomingEvents?userId=${
            userData ? userData?.data?._id : null
          }&limit=12&page=${pageNumber}`,
        );
        if (res && res.data) {
          const newLives = res.data.data.result;
          if (newLives.length > 0) {
            if (pageNumber === 1) {
              setUpcomingLives([]);
            }
            setUpcomingLives(prevData => [...prevData, ...newLives]);
            setPageLive(pageNumber);
          } else {
            setHasMoreDataLive(false); // No more data to load
          }
        }
      } catch (error) {
        console.log('Error fetching support history', error);
      } finally {
        setLoading(false);
      }
    },
    [userData],
  );

  const onRefreshPast = useCallback(async () => {
    setRefreshingPast(true);
    setPagePast(1);
    setHasMoreDataPast(true);
    setPastLives([]);
    fetchPastEvents(1).finally(() => setRefreshingPast(false));
  }, [fetchPastEvents]);

  const fetchPastEvents = useCallback(
    async pageNumber => {
      setLoadingPast(true);
      try {
        const res = await axiosInstance.get(
          `content/PastEvents?userId=${
            userData ? userData?.data?._id : null
          }&limit=12&page=${pageNumber}`, // Use passed offset value
        );
        if (res && res.data) {
          let pastLives = res.data.data.result;

          if (pastLives.length > 0) {
            if (pageNumber === 1) {
              setPastLives([]);
            }
            setPastLives(prevData => [...prevData, ...pastLives]);
            setPagePast(pageNumber);
          } else {
            setHasMoreDataPast(false); // No more data to load
          }
        }
      } catch (error) {
      } finally {
        setLoadingPast(false);
      }
    },
    [userData],
  );

  const renderFooterLive = () => {
    if (!loading) return null;
    return <ActivityIndicator size="large" color={colors.themeColor} />;
  };

  const loadMoreDataLive = () => {
    if (!loading && hasMoreDataLive) {
      fetchUpcomingEvents(pagelive + 1);
    }
  };
  const loadMoreDataPast = () => {
    if (!loadingpast && hasMoreDataPast) {
      fetchPastEvents(pagePast + 1);
    }
  };

  const renderFooterPast = () => {
    if (!loadingpast) return null;
    return <ActivityIndicator size="large" color={colors.themeColor} />;
  };

  const onPressTab = useCallback(
    val => {
      if (val === '1') {
        onRefreshLive();
        setToggle('live');
      }
      if (val === '2') {
        onRefreshPast();
        setToggle('past');
      }
      setTabs(val);
    },
    [onRefreshLive, onRefreshPast],
  );

  const onGeterify = useCallback(async () => {
    try {
      const res = await axiosInstance.get(
        `user/getUserById?userId=${userData?.data?._id}`,
      );
      if (res && res.data) {
        let data = res.data;
        if (data.status) {
          setInfo(data.data);
        }
      }
    } catch (error) {}
  }, [userData]);

  useEffect(() => {
    if (userData !== undefined) {
      onGeterify();
    }
  }, [isFocused, onGeterify, userData]);

  const handleEventChnagedApi = useCallback(
    async ({status}) => {
      if (status === true && Retry_Count === 0) {
        onRefreshLive();
        onRefreshPast();
        Retry_Count++;
      }

      setTimeout(() => {
        Retry_Count = 0;
      }, 1000);
    },
    [onRefreshLive, onRefreshPast],
  );
  useEffect(() => {
    socketManager.handleChangedEvent(handleEventChnagedApi);

    return () => {
      socketManager.socket.off('eventchanged', handleEventChnagedApi);
    };
  }, [handleEventChnagedApi]);

  useEffect(() => {
    fetchUpcomingEvents(1);
    fetchPastEvents(1);
  }, [fetchPastEvents, fetchUpcomingEvents]);

  useEffect(() => {
    onRefreshLive();
    onRefreshPast();
  }, [isFocused, onRefreshLive, onRefreshPast]);

  useEffect(() => {
    (async () => {
      try {
        const res = await axiosInstance.get(
          `/user/getAddress?userId=${userData.data._id}`,
        );
        if (res && res.data) {
          let addr = res.data.data;

          if (addr == null) {
            setAddress('');

            setInputs(prevState => ({
              ...prevState,
              address: '',
              name: '',
              city: '',
              zip: '',
            }));

            setCountry({name: 'United States'});
            setSelected('+1');
            setPhone('');
            setValue(null);
          } else {
            setAddress(addr);

            setInputs(prevState => ({
              ...prevState,
              address: addr.address,
              name: addr.name,
              city: addr.city,
              zip: addr.zipCode,
            }));

            setCountry({name: addr.country});
            setSelected(`+${addr.countryCode}`);
            setPhone(addr.phoneNumber.toString());
            setValue(addr.size);
          }
        }
      } catch (error) {}
    })();
  }, [userData, isFocused]);

  useEffect(() => {
    (async () => {
      try {
        const res = await axiosInstance.get(
          `ticket/getAllTicketsByUser?userId=${userData.data._id}`,
        );
        if (res && res.data) {
          if (res?.data?.status) {
            setAllTickets(res.data.data);
          } else {
            setAllTickets({
              royalTicketNo: 0,
              vipTicketNo: 0,
              basicTicketNo: 0,
            });
          }
        }
      } catch (error) {
        //  console.log('Error fetching user details1:', error);
      }
    })();
  }, [userData, loading, isFocused]);

  const TicketsData = [
    {
      title:
        toggle === 'live'
          ? 'BOOK WITH ROYAL TICKET'
          : 'WATCH WITH ROYAL TICKET',
      name: 'Royal',
      color: 'rgba(187, 138, 1, 1)',
      desc:
        toggle === 'live'
          ? [
              {
                title: 'Live Performance',
              },

              {
                title: 'Invite 6 friend (limit)',
              },
              {
                title: 'Gift (shirts,caps etc)',
              },
            ]
          : [
              {
                title: 'Live Performance',
              },

              {
                title: 'Invite 6 friend (limit)',
              },
            ],
      _id: 1,
    },
    {
      title:
        toggle === 'live' ? 'BOOK WITH VIP TICKET' : 'WATCH WITH VIP TICKET',
      name: 'Vip',
      color: 'rgba(110, 110, 110, 1)',
      desc: [
        {
          title: 'Live Performance',
        },
        {
          title: 'Invite 4 friend (limit)',
        },
      ],
      _id: 1,
    },
    {
      title:
        toggle === 'live'
          ? 'BOOK WITH BASIC TICKET'
          : 'WATCH WITH BASIC TICKET',
      name: 'Basic',
      color: 'rgba(178, 100, 61, 1)',
      desc: [
        {
          title: 'Live Performance',
        },
        {
          title: 'Invite 2 friend (limit)',
        },
      ],
      _id: 1,
    },
  ];

  const onValid = () => {
    Keyboard.dismiss();
    let isValid = true;

    // if (value == null) {
    //   isValid = false;
    //   return;
    // }

    if (!inputs.name) {
      handleError('Enter your Name', 'name');
      isValid = false;
      return;
    }

    if (!inputs.address) {
      handleError('Enter your Address', 'address');
      isValid = false;
      return;
    }
    if (!inputs.city) {
      handleError('Enter your City', 'city');
      isValid = false;
      return;
    }

    if (!inputs.zip) {
      handleError('Enter your ZipCode', 'zip');
      isValid = false;
      return;
    }

    if (!phone) {
      handleError('Enter your Phone Number', 'phone');
      isValid = false;
      return;
    }

    if (isValid) {
      onBookRoyal();
    }
  };

  const onValidUpdate = () => {
    Keyboard.dismiss();
    let isValid = true;

    // if (value == null) {
    //   isValid = false;
    //   return;
    // }

    if (!inputs.name) {
      handleError('Enter your Name', 'name');
      isValid = false;
      return;
    }

    if (!inputs.address) {
      handleError('Enter your Address', 'address');
      isValid = false;
      return;
    }
    if (!inputs.city) {
      handleError('Enter your City', 'city');
      isValid = false;
      return;
    }

    if (!inputs.zip) {
      handleError('Enter your ZipCode', 'zip');
      isValid = false;
      return;
    }

    if (!phone) {
      handleError('Enter your Phone Number', 'phone');
      isValid = false;
      return;
    }

    if (isValid) {
      onBookRoyalUpdate();
    }
  };

  const onBookRoyalUpdate = () => {
    setLoadBook(true);
    let payload = {
      userId: userData?.data?._id,
      address: inputs.address,
      name: inputs.name,
      countryCode: selected,
      phoneNumber: phone,
      country: country.name,
      city: inputs.city,
      zipCode: inputs.zip,
      // size: value,
    };

    if (content?.gift && value !== null) {
      payload.size = value;
    }
    axiosInstance
      .post('user/createAddress', payload)
      .then(res => {
        if (res && res.data) {
          setShow(false);
          setShowPassModal(false);
          onHandleBookNowUpdate();
        }
      })
      .catch(err => {
        if (err && err.response && err.response.data) {
          console.log('err', err.response.data);
          let errResp = err.response.data;
          showError(errResp.message);
          setLoadBook(false);
          setShowPassModal(false);
        }
      })
      .finally(() => {
        setLoadBook(false);
      });
  };
  const onBookRoyal = () => {
    setLoadBook(true);
    let payload = {
      userId: userData?.data?._id,
      address: inputs.address,
      name: inputs.name,
      countryCode: selected,
      phoneNumber: phone,
      country: country.name,
      city: inputs.city,
      zipCode: inputs.zip,
    };
    if (content?.gift && value !== null) {
      payload.size = value;
    }

    axiosInstance
      .post('user/createAddress', payload)
      .then(res => {
        if (res && res.data) {
          setShow(false);
          setShowPassModal(false);
          onHandleBookNow();
        }
      })
      .catch(err => {
        if (err && err.response && err.response.data) {
          console.log('err', err.response.data);
          let errResp = err.response.data;
          showError(errResp.message);
          setLoadBook(false);
          setShowPassModal(false);
        }
      })
      .finally(() => {
        setLoadBook(false);
      });
  };
  const onHandleValidate = () => {
    if (userData !== undefined) {
      if (getTickets !== undefined) {
        if (getTickets?.basicTicketNo > 0 && expandedIndex === 'Basic') {
          onHandleBookNow();
        } else if (getTickets?.vipTicketNo > 0 && expandedIndex === 'Vip') {
          onHandleBookNow();
        } else if (getTickets?.royalTicketNo > 0 && expandedIndex === 'Royal') {
          setShow(true);
          // onHandleBookNow();
        } else {
          setShowPassModal(false);

          setTimeout(() => {
            setShowPassModalFailed(true);
          }, 500);
        }
      }
    } else {
      setShowPassModal(false);
      navigation.navigate('loginfirst');
    }
  };

  const onPressCancelBooking = () => {
    setLoadBook(true);
    axiosInstance
      .delete(
        `ticket/cancelContentTicket?userId=${userData?.data?._id}&contentId=${content?._id}`,
      )
      .then(res => {
        if (res && res.data) {
          setExpandedIndex(null);
          setShowPassModalCancel(false);
          setEdit(false);
          setShow(false);
          showSucess(res.data.message);
        }
      })
      .catch(err => {
        if (err && err.response && err.response.data) {
          console.log('err', err.response.data);
          let errResp = err.response.data;
          showError(errResp.message);
          setLoadBook(false);
          setShowPassModalCancel(false);
        }
      })
      .finally(() => {
        setLoadBook(false);
      });
  };

  const onPressCancel = () => {
    setShowPassModal(false);

    setTimeout(() => {
      setShowPassModalCancel(true);
    }, 500);
  };
  const onHandleUpdate = () => {
    if (userData !== undefined) {
      if (getTickets !== undefined) {
        if (getTickets?.basicTicketNo > 0 && expandedIndex === 'Basic') {
          onHandleBookNowUpdate();
        } else if (getTickets?.vipTicketNo > 0 && expandedIndex === 'Vip') {
          onHandleBookNowUpdate();
        } else if (getTickets?.royalTicketNo > 0 && expandedIndex === 'Royal') {
          setShow(true);
          // onHandleBookNow();
        } else {
          setShowPassModal(false);

          setTimeout(() => {
            setShowPassModalFailed(true);
          }, 500);
        }
      }
    } else {
      setShowPassModal(false);
      navigation.navigate('loginfirst');
    }
  };

  const onHandleBookNowUpdate = () => {
    setLoadBook(true);
    let payload = {
      userId: userData?.data?._id,
      contentId: content?._id,
      ticketType: expandedIndex,
    };

    axiosInstance
      .post('ticket/editBuyContent', payload)
      .then(res => {
        if (res && res.data) {
          setExpandedIndex(null);
          setShowPassModal(false);
          setEdit(false);
          setShow(false);
          setTimeout(() => {
            setShowPassModalConfirm(true);
          }, 500);
        }
      })
      .catch(err => {
        if (err && err.response && err.response.data) {
          console.log('err', err.response.data);
          let errResp = err.response.data;
          showError(errResp.message);
          setLoadBook(false);
          setShowPassModal(false);
        }
      })
      .finally(() => {
        setLoadBook(false);
      });
  };

  const onHandleBookNow = () => {
    setLoadBook(true);
    let payload = {
      userId: userData?.data?._id,
      contentId: content?._id,
      ticketType: expandedIndex,
    };

    axiosInstance
      .post('ticket/buyContentByTicket', payload)
      .then(res => {
        if (res && res.data) {
          setExpandedIndex(null);
          setShowPassModal(false);
          // onRefreshLive();
          setTimeout(() => {
            setShowPassModalConfirm(true);
          }, 500);
        }
      })
      .catch(err => {
        if (err && err.response && err.response.data) {
          console.log('err', err.response.data);
          let errResp = err.response.data;
          showError(errResp.message);
          setLoadBook(false);
          setShowPassModal(false);
        }
      })
      .finally(() => {
        setLoadBook(false);
      });
  };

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
                  color: 'white',
                }}>
                {'\u2022'}
              </Text>
            </Column>
            <Column>
              <Text
                style={{
                  fontFamily: fontFamily.regular,
                  fontSize: textScale(12),
                  color: colors.whiteColor,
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

  // const isEventWithinOneHour = (eventTime, scheduleDate) => {
  //   const eventDateTime = moment(scheduleDate).set({
  //     hour: moment(eventTime, 'h:mm a').hour(),
  //     minute: moment(eventTime, 'h:mm a').minute(),
  //     second: 0,
  //   });

  //   const now = moment();
  //   const diff = eventDateTime.diff(now);

  //   return diff > 0 && diff <= 3600000;
  // };

  const isEventWithinOneHour = (eventTime, scheduleDate) => {
    const eventDateTime = moment(scheduleDate, 'DD/MM/YYYY').set({
      hour: moment(eventTime, 'h:mm A').hour(),
      minute: moment(eventTime, 'h:mm A').minute(),
      second: 0,
    });

    const now = moment();

    // Check if the event is on the same day
    const isSameDay = now.isSame(eventDateTime, 'day');

    // Check if the event is in the future and within one hour
    const diff = eventDateTime.diff(now);
    const isWithinOneHour = diff > 0 && diff <= 3600000; // 3600000 milliseconds = 1 hour

    // Generate a unique key if the event is not on the same day
    const uniqueKey = !isSameDay ? 'other_day' : null;

    return {
      isWithinOneHour: isSameDay && isWithinOneHour,
      uniqueKey,
    };
  };

  function getTicketValue(ticketType) {
    if (ticketType === 'Basic') {
      return 2;
    } else if (ticketType === 'Vip') {
      return 4;
    } else if (ticketType === 'Royal') {
      return 6;
    }
  }

  useEffect(() => {
    const calculateTimeLeft = () => {
      const eventDateTime = moment(showDDate, 'DD/MM/YYYY').set({
        hour: moment(modalTime, 'h:mm A').hour(),
        minute: moment(modalTime, 'h:mm A').minute(),
        second: 0,
      });

      const now = moment();
      const diff = eventDateTime.diff(now);

      let obj = {
        time: {},
        isCheck: false,
      };
      if (now.isSame(eventDateTime, 'day')) {
        if (diff > 0 && diff <= 3600000) {
          const duration = moment.duration(diff);

          obj.time = {
            hours: duration.hours(),
            minutes: duration.minutes(),
            seconds: duration.seconds(),
          };

          setTimeLeft(obj);
        } else if (diff <= 0) {
          // Event has passed
          obj.isCheck = true;
          setTimeLeft(obj);
        } else {
          obj.isCheck = true;
          // Event is still in the future but not within 1 hour
          setTimeLeft(obj);
        }
      }
      // else {
      //   console.log('w');

      //   obj.isCheck = true;
      //   // Event is still in the future but not within 1 hour
      //   setTimeLeft(obj);
      // }
    };

    // const mainRoom = 'main-room';
    // socketManager.createMainRoom(mainRoom);

    calculateTimeLeft();

    const interval = setInterval(() => {
      calculateTimeLeft();
    }, 1000);

    return () => clearInterval(interval);
  }, [modalTime, showDDate]);

  const onPressNotifications = useCallback(() => {
    if (userData !== undefined) {
      navigation.navigate('notif');
    } else {
      showError('Please Login First');
    }
  }, [navigation, userData]);
  const renderItemUpcoming = ({item, index}) => {
    const onPessOpenModal = contentVal => {
      //   let chargeContent = contentVal?.charges;
      let statusEvent = contentVal?.eventStatus;
      console.log('contentVal', contentVal);
      const utcDateTime = momentTz.utc(contentVal?.completeTime);

      const localTimeZone = momentTz.tz.guess();
      const convertedLocalTime = utcDateTime.clone().tz(localTimeZone);

      const localDate = convertedLocalTime.format('DD/MM/YYYY');
      const showDate = convertedLocalTime.format('DD/MMM/YYYY');
      const localTime = convertedLocalTime.format('h:mm A');

      // console.log('localDate', localDate, localTime);

      const isWithinOneHour = isEventWithinOneHour(localTime, localDate);

      console.log('isWithinOneHour', isWithinOneHour);

      // if (userData === undefined) {
      //   showError('Please Login to See Tickets and Live Events');
      //   return;
      // }
      setLoadingLive({[index]: true});
      axiosInstance
        .get(
          `ticket/checkBuyContent?contentId=${contentVal._id}&userId=${
            userData ? userData?.data?._id : null
          }`,
        )
        .then(res => {
          if (res && res.data) {
            if (res?.data?.status) {
              let typeTicket = res.data.data.ticketType;

              let myTicket = getTicketValue(typeTicket);

              if (statusEvent === 'Start') {
                console.log('START');
                console.log('timeLeft', timeLeft);

                if (timeLeft === null && statusEvent !== 'Start') {
                  setShowPassModal(false);
                  showError('Waiting For the Artist to Start The Event');
                  return;
                }
                console.log('yuuyu');

                setLoadingLive({[index]: true});

                const mainRoom = contentVal?.mainRoom;

                if (socketManager.isConnected()) {
                  socketManager.joinMainRoom(
                    info?.username,
                    mainRoom,
                    userData?.data?._id,
                  );
                } else if (!socketManager.isConnected()) {
                  socketManager.reconnectSocket();
                  socketManager.joinMainRoom(
                    info?.username,
                    mainRoom,
                    userData?.data?._id,
                  );
                }
                setShowPassModal(false);
                setPlatformCode(false);
                setLiveMainRoomName(mainRoom);

                navigation.navigate('SingleRoom', {
                  tcType: myTicket,
                  eventTime: localTime,
                  scheduleDate: localDate,
                  audio: false,
                  flip: false,
                  contentId: contentVal?._id,
                  mainRoom: mainRoom,
                  host: false,
                });
              } else if (
                statusEvent === 'Pending' &&
                isWithinOneHour?.isWithinOneHour &&
                isWithinOneHour?.uniqueKey === null
              ) {
                console.log('PENDING!!');

                setLoadingLive({[index]: true});
                axiosInstance
                  .put(
                    `content/updateContentStatus?id=${contentVal?._id}&eventStatus=Start`,
                  )
                  .then(respo => {
                    if (respo && respo.data) {
                      const mainRoom = contentVal?.mainRoom;

                      if (socketManager.isConnected()) {
                        socketManager.joinMainRoom(
                          info?.username,
                          mainRoom,
                          userData?.data?._id,
                        );
                      } else if (!socketManager.isConnected()) {
                        socketManager.reconnectSocket();
                        socketManager.joinMainRoom(
                          info?.username,
                          mainRoom,
                          userData?.data?._id,
                        );
                      }
                      setShowPassModal(false);
                      setPlatformCode(false);
                      setLiveMainRoomName(mainRoom);

                      navigation.navigate('SingleRoom', {
                        tcType: myTicket,
                        eventTime: localTime,
                        scheduleDate: localDate,
                        audio: false,
                        flip: false,
                        contentId: contentVal?._id,
                        mainRoom: mainRoom,
                        host: false,
                      });
                    }
                  })
                  .catch(error => {})
                  .finally(() => {
                    setLoadingLive({[index]: false});
                  });
              } else {
                // if (
                //   !isWithinOneHour?.isWithinOneHour &&
                //   isWithinOneHour.uniqueKey === null
                // ) {
                //   showError(`Event Time is ${localTime} But Not Yet Started`);
                // } else {
                setContent(contentVal);
                setModalDate(showDate);
                setShowDate(localDate);
                setModalTime(localTime);
                setExpandedIndex(res.data.data.ticketType);
                setFlag(true);
                setIsEvent(false);
                setShowPassModal(true);
                // }
              }
            } else {
              setContent(contentVal);
              setModalDate(showDate);
              setShowDate(localDate);
              setModalTime(localTime);
              setExpandedIndex(null);
              setFlag(false);
              setIsEvent(false);
              setShowPassModal(true);
            }
          }
        })
        .catch(err => {
          setLoadingLive({[index]: false});
          if (err && err.response && err.response.data) {
            console.log('err', err.response.data);
            let errResp = err.response.data;
            showError(errResp.message);
          }
        })
        .finally(() => {
          setLoadingLive({[index]: false});
        });
    };

    const utcDateTime = momentTz.utc(item?.completeTime);
    const localTimeZone = momentTz.tz.guess();
    const convertedLocalTime = utcDateTime.clone().tz(localTimeZone);
    const showDate = convertedLocalTime.format('DD/MMM/YYYY');
    const isLoading = loadingLive[index] || false;

    return (
      <CardComp
        formattedDate={showDate}
        item={item}
        isLoading={isLoading}
        handlePastLiveCard={() => onPessOpenModal(item, index)}
      />
    );
  };

  const renderItemPast = ({item, index}) => {
    const handlePastLiveCard = async data => {
      if (userData !== undefined) {
        setLoadPast({[index]: true});
        try {
          const res = await axiosInstance.get(
            `/content/isContentBuyed?userId=${userData?.data?._id}&contentId=${data._id}`,
          );
          if (res && res.data) {
            if (res.data.status) {
              let typeTicket = res.data.data.ticketType;
              let myTicket = getTicketValue(typeTicket);

              setIsPastCreator(true);

              const result = await axiosInstance.get(
                `content/getAllVideoUrl?contentId=${data?._id}`,
              );

              if (result && result.status) {
                const urls = result?.data?.data?.url;
                navigation.navigate('pastStream', {
                  data: urls,
                  tcType: myTicket,
                });
              }
            } else {
              setContent(data);
              setModalDate(localDate);
              setModalTime(localTime);
              setExpandedIndex(null);
              setFlag(false);
              setIsEvent(true);
              setShowPassModal(true);
            }
          }
        } catch (error) {
          console.log('Error', error);
        } finally {
          setLoadPast({[index]: false});
        }
      } else {
        setContent(data);
        setModalDate(localDate);
        setModalTime(localTime);
        setExpandedIndex(null);
        setFlag(false);
        setIsEvent(true);
        setShowPassModal(true);
      }
    };
    const utcDateTime = momentTz.utc(item?.completeTime);
    const localTimeZone = momentTz.tz.guess();
    const convertedLocalTime = utcDateTime.clone().tz(localTimeZone);
    const localDate = convertedLocalTime.format('DD/MM/YYYY');
    const localTime = convertedLocalTime.format('h:mm A');
    const isLoadingpast = loadpast[index] || false;

    return (
      <CardComp
        formattedDate={undefined}
        item={item}
        isLoading={isLoadingpast}
        handlePastLiveCard={() => handlePastLiveCard(item)}
      />
    );
  };

  const onHandleOKPress = useCallback(() => {
    onRefreshLive();
    onRefreshPast();
    setShowPassModalConfirm(false);
  }, [onRefreshLive, onRefreshPast]);

  const handlePress = () => {
    navigation.navigate('searchUser');
  };

  const onPressCloseModal = () => {
    setContent(undefined);
    setShowPassModal(false);
    setEdit(false);
    setShow(false);
    setExpandedIndex(null);
    onRefreshLive();
    onRefreshPast();
  };
  const onLoadStart = () => {
    setLoadVideo(true);
  };

  const onLoad = data => {
    setLoadVideo(false);
  };
  const onBuffer = ({isBuffering}) => {
    setLoadVideo(isBuffering);
  };

  const onPressOpenDetails = () => {
    if (userData !== undefined) {
      setLoading(true);
      axiosInstance
        .get(
          `content/getUserCompleteDetails?userId=${userData?.data?._id}&searchId=${content?.userId}`,
        )
        .then(response => {
          setLoading(false);
          setShowPassModal(false);
          navigation.navigate('userdetails', {
            user: response.data.data,
            serchId: content?.userId,
          });
        });
    } else {
      setShowPassModal(false);
      showError(`Login FIrst To View User's Profile`);
    }
  };

  useEffect(() => {
    checkForAppUpdate();
  }, [checkForAppUpdate, isFocused]);

  useEffect(() => {
    // if (!socketManager.isConnected()) {
    if (userData !== undefined) {
      // socketManager.initSocket();
      socketManager.initialConnection(userData?.data?._id);
    }
    // }
  }, [isFocused, userData]);

  return (
    <WrapperContainer>
      {/* Search Tab */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: moderateScale(12),
          paddingHorizontal: moderateScale(12),
        }}>
        <TouchableOpacity onPress={() => navigation.navigate('performance')}>
          <Image
            source={require(imgUrl)}
            style={{
              width: moderateScale(44),
              height: moderateScale(44),
            }}
            resizeMode="contain"
          />
        </TouchableOpacity>
        <TouchableOpacity style={{flex: 1}} onPress={handlePress}>
          <View
            style={{flex: 1, flexDirection: 'row', alignItems: 'center'}}
            pointerEvents="none">
            <View
              style={{
                position: 'absolute',
                zIndex: 10,
                left: moderateScale(16),
              }}>
              <Icon name="search" color={colors.whiteColor} size={18} />
            </View>

            <TextInput
              style={styles.input}
              placeholder="Search ..."
              placeholderTextColor={colors.whiteColor}
              editable={false}
              // onChangeText={text => handleOnchange(text, 'firstname')}
            />
          </View>
        </TouchableOpacity>
        <View style={{flexDirection: 'row', gap: moderateScale(12)}}>
          <Icon
            name="bag-handle-outline"
            color={colors.themeColor}
            size={24}
            onPress={() => navigation.navigate('bought')}
          />
          <Icon
            name="notifications-outline"
            color={colors.themeColor}
            size={24}
            onPress={onPressNotifications}
          />
        </View>
      </View>
      {/* Tabs */}
      {/* <ButtonComp
        title="GO Live"
        onPress={() => navigation.navigate('livelanding')}
      /> */}

      <View
        style={{
          flexDirection: 'row',
          // justifyContent: 'space-around',
          borderWidth: 2,
          borderColor: colors.themeColor,
          marginHorizontal: moderateScale(18),
          borderRadius: moderateScale(26),
          marginTop: moderateScale(16),
          backgroundColor: colors.tabs,
        }}>
        <TouchableOpacity
          // disabled={loading}
          onPress={() => onPressTab('1')}
          style={[
            styles.btnStyle,
            {backgroundColor: tabs === '1' ? colors.green : colors.tabs},
          ]}>
          <Text style={styles.textStyle}>Upcoming Lives</Text>
        </TouchableOpacity>
        <TouchableOpacity
          // disabled={loadingpast}
          onPress={() => onPressTab('2')}
          style={[
            styles.btnStyle,
            {backgroundColor: tabs === '2' ? colors.green : colors.tabs},
          ]}>
          <Text style={styles.textStyle}>Past Lives</Text>
        </TouchableOpacity>
      </View>

      <View
        style={{
          marginLeft: moderateScale(8),
          marginTop: moderateScale(12),
          flex: 1,
          marginBottom: bottomTabBarHeight + moderateScale(6),
        }}>
        {tabs === '1' ? (
          <FlatList
            data={lives}
            refreshControl={
              <RefreshControl
                refreshing={refreshingLive}
                onRefresh={onRefreshLive}
              />
            }
            renderItem={renderItemUpcoming}
            numColumns={3}
            ListFooterComponent={renderFooterLive}
            ListEmptyComponent={<NotFound message="No Data Found" />}
            onEndReached={loadMoreDataLive}
            onEndReachedThreshold={0.5}
            keyExtractor={(item, index) => 'key' + index}
          />
        ) : (
          <FlatList
            data={past}
            refreshControl={
              <RefreshControl
                refreshing={refreshingPast}
                onRefresh={onRefreshPast}
              />
            }
            renderItem={renderItemPast}
            ListFooterComponent={renderFooterPast}
            ListEmptyComponent={<NotFound message="No Data Found" />}
            onEndReached={loadMoreDataPast}
            onEndReachedThreshold={0.5}
            numColumns={3}
            keyExtractor={(item, index) => 'key' + index}
          />
        )}
      </View>

      <TicketModalConfirm
        showPassModalConfirm={showPassModalConfirm}
        setShowPassModalConfirm={setShowPassModalConfirm}
        onPressOk={onHandleOKPress}
        text={'Congratulations on booking this event'}
      />
      <TicketModalFailed
        showPassModalFailed={showPassModalFailed}
        setShowPassModalFailed={setShowPassModalFailed}
        text={'Please visit ticket section to purchase ticket'}
      />
      <CancelModal
        showPassModalCancel={showPassModalCancel}
        onPressCancelBooking={onPressCancelBooking}
        setShowPassModalCancel={setShowPassModalCancel}
        loadBook={loadBook}
        text={'Are you sure you want to cancel this booking'}
      />
      <ModalComp
        key={'2'}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        isVisible={showPassModal}
        hasBackdrop={true}
        backdropOpacity={0.8}
        backdropColor={'rgba(0, 0, 0, 0.5)'}
        // onBackdropPress={() => setShowPassModal(false)}
        style={{margin: 0, justifyContent: 'flex-end'}}
        avoidKeyboard>
        {!edit ? (
          <View
            style={[
              !show ? styles.modalStyle : styles.modalStyleRoyal,
              {backgroundColor: 'rgba(0, 0, 0, 0.9)'},
            ]}>
            {!show && (
              <View style={{alignItems: 'center'}}>
                <Video
                  ref={ref => (videoPlayer.current = ref)}
                  source={{
                    uri:
                      content?.promoVideo !== null ||
                      content?.promoVideo !== undefined
                        ? content?.promoVideo
                        : videoUrl,
                  }}
                  paused={false}
                  repeat={true}
                  muted={isMuted}
                  style={{
                    width: width,
                    height: moderateScale(230),
                    borderRadius: moderateScale(20),
                    opacity: 0.6,
                  }}
                  onBuffer={onBuffer}
                  onLoadStart={onLoadStart}
                  onLoad={onLoad}
                  resizeMode="contain"
                />
                {loadvideo && (
                  <View style={styles.loaderOverlay}>
                    <ActivityIndicator
                      size={'small'}
                      color={colors.whiteColor}
                    />
                  </View>
                )}
                <View
                  style={{
                    position: 'absolute',
                    right: moderateScale(12),
                    top: moderateScale(8),
                    paddingHorizontal: moderateScale(12),
                  }}>
                  <TouchableOpacity onPress={onPressCloseModal}>
                    <Icon
                      name="close-circle-outline"
                      size={28}
                      color={colors.themeColor}
                    />
                  </TouchableOpacity>
                </View>
                {!isEvent && (
                  <View
                    style={{
                      position: 'absolute',
                      left: moderateScale(12),
                      top: moderateScale(8),
                      paddingHorizontal: moderateScale(18),
                      // flexDirection: 'row',
                    }}>
                    <Text
                      style={{
                        fontFamily: fontFamily.semiBold,
                        fontSize: textScale(16),
                        color: colors.themeColor,
                      }}>
                      {modalDate}
                      {' , '}
                      {modalTime}
                    </Text>
                    {timeLeft !== null && !timeLeft.isCheck && (
                      <Text
                        style={{
                          fontFamily: fontFamily.semiBold,
                          fontSize: textScale(16),
                          color: colors.themeColor,
                        }}>
                        {`${timeLeft?.time?.hours}h ${timeLeft?.time?.minutes}m ${timeLeft?.time?.seconds}s`}
                      </Text>
                    )}
                  </View>
                )}
                <View
                  style={{
                    position: 'absolute',
                    left: moderateScale(12),
                    bottom: moderateScale(8),
                    paddingHorizontal: moderateScale(18),
                  }}>
                  <View
                    style={{
                      flex: 1,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: width * 0.86,
                    }}>
                    <TouchableOpacity onPress={onPressOpenDetails}>
                      <View
                        style={{
                          flexDirection: 'row',
                          gap: moderateScale(5),
                          alignItems: 'center',
                        }}>
                        {loading ? (
                          <ActivityIndicator
                            size={'small'}
                            color={colors.themeColor}
                          />
                        ) : (
                          <FastImageComp
                            url={
                              content?.user?.profileUrl !== null &&
                              content?.user?.profileUrl !== undefined
                                ? content?.user?.profileUrl
                                : personUrl
                            }
                            imageStyle={{
                              width: moderateScale(42),
                              height: moderateScale(42),
                              borderRadius: moderateScale(21),
                            }}
                          />
                        )}

                        <View>
                          <Text
                            style={[
                              styles.nameStyle,
                              {
                                fontSize: textScale(14),
                                fontFamily: fontFamily.medium,
                              },
                            ]}>
                            {content?.user?.name}
                          </Text>
                          <Text
                            style={[
                              styles.placeStyle,
                              {
                                fontSize: textScale(14),
                                fontFamily: fontFamily.regular,
                              },
                            ]}>
                            {content?.category?.name}
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={toggleMute}>
                      <Octicons
                        name={isMuted ? 'mute' : 'unmute'}
                        size={24}
                        color={colors.themeColor}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
            {!flagg ? (
              <View>
                <Text
                  style={{
                    fontFamily: fontFamily.semiBold,
                    fontSize: textScale(18),
                    color: colors.whiteColor,
                    textTransform: 'capitalize',
                    textAlign: 'center',
                    marginTop: show
                      ? insets.top + moderateScale(12)
                      : moderateScale(12),
                    marginBottom: moderateScale(12),
                  }}>
                  Select Your Ticket
                </Text>

                {!show ? (
                  <>
                    <View>
                      {TicketsData.map((item, index) => (
                        <View
                          key={index}
                          style={{
                            marginHorizontal: moderateScale(16),
                            marginBottom: moderateScale(12),
                            borderWidth: 1,
                            borderColor: item.color,
                            borderRadius: moderateScale(14),
                          }}>
                          <TouchableOpacity
                            onPress={() => onPressOpenButton(item)}
                            style={[
                              styles.buttonContainer,
                              {backgroundColor: item.color},
                            ]}
                            activeOpacity={0.7}>
                            <View
                              style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                              }}>
                              <View
                                style={{
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                }}>
                                <Icon
                                  name={
                                    expandedIndex === item?.name
                                      ? 'radio-button-on'
                                      : 'radio-button-off'
                                  }
                                  size={24}
                                  color={colors.whiteColor}
                                />
                                <Text
                                  style={[
                                    styles.searchtext,
                                    {
                                      marginLeft: moderateScale(12),
                                      fontSize: textScale(14),
                                      textTransform: 'uppercase',
                                    },
                                  ]}>
                                  {item?.title}
                                </Text>
                              </View>

                              <MaterialIcon
                                name={
                                  expandedIndex === item?.name
                                    ? 'keyboard-arrow-up'
                                    : 'keyboard-arrow-down'
                                }
                                size={28}
                                color={colors.whiteColor}
                              />
                            </View>
                          </TouchableOpacity>
                          {expandedIndex === item?.name && (
                            <Text
                              style={[
                                styles.searchtext,
                                {
                                  marginLeft: moderateScale(12),
                                  fontSize: textScale(14),
                                  textTransform: 'lowercase',
                                  width: width * 0.8,
                                  marginBottom: moderateScale(8),
                                  marginTop: moderateScale(8),
                                },
                              ]}>
                              <UnorderedList texts={item?.desc} />
                            </Text>
                          )}
                        </View>
                      ))}
                    </View>
                  </>
                ) : (
                  <View style={{padding: moderateScale(12)}}>
                    <TouchableOpacity
                      onPress={() => setShow(false)}
                      style={{
                        position: 'absolute',
                        left: moderateScale(12),
                        top: moderateScale(-24),
                      }}>
                      <Icon
                        name="arrow-back-circle-outline"
                        size={28}
                        color={colors.themeColor}
                      />
                    </TouchableOpacity>
                    <KeyboardAvoidingView
                      behavior={Platform.OS === 'ios' ? 'padding' : {}}>
                      <ScrollView
                        keyboardShouldPersistTaps={'always'}
                        style={{
                          marginBottom: moderateScale(70),
                        }}>
                        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                          <View style={{flex: 1}}>
                            {content?.gift && (
                              <Dropdown
                                style={[styles.dropdown]}
                                placeholderStyle={styles.placeholderStyle}
                                selectedTextStyle={styles.selectedTextStyle}
                                inputSearchStyle={styles.inputSearchStyle}
                                itemTextStyle={styles.itemTextStyle}
                                containerStyle={styles.containerStyle}
                                activeColor={styles.activeColor}
                                iconStyle={styles.iconStyle}
                                data={category}
                                maxHeight={200}
                                labelField="label"
                                valueField="label"
                                // search
                                // searchPlaceholder="Search..."
                                placeholder={
                                  !isFocus ? 'Select Your Size' : '...'
                                }
                                value={value}
                                onFocus={() => setIsFocus(true)}
                                onBlur={() => setIsFocus(false)}
                                onChange={item => {
                                  setValue(item.label);
                                  setIsFocus(false);
                                }}
                              />
                            )}
                            <View
                              style={
                                {
                                  // marginTop: moderateScale(12),
                                  //  marginBottom: moderateScale(12),
                                }
                              }>
                              {address !== '' ? (
                                <View>
                                  <Text
                                    style={[
                                      styles.price,
                                      {
                                        fontFamily: fontFamily.medium,
                                        marginBottom: moderateScale(8),
                                      },
                                    ]}>
                                    Shipping Address *
                                    <Text
                                      style={{
                                        color: colors.redColor,
                                        fontSize: textScale(12),
                                      }}>
                                      {'  '}
                                      Default
                                    </Text>
                                  </Text>
                                </View>
                              ) : (
                                <TouchableOpacity
                                  onPress={() => setShowAddr(!showAddr)}
                                  activeOpacity={0.7}
                                  style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    marginBottom: moderateScale(10),
                                  }}>
                                  <Text
                                    style={[
                                      styles.price,
                                      {
                                        fontFamily: fontFamily.medium,
                                        marginBottom: moderateScale(8),
                                      },
                                    ]}>
                                    + Add New Address
                                  </Text>
                                  <MaterialIcon
                                    name={
                                      showAddr
                                        ? 'keyboard-arrow-up'
                                        : 'keyboard-arrow-down'
                                    }
                                    size={24}
                                    color={colors.whiteColor}
                                  />
                                </TouchableOpacity>
                              )}
                              {!showAddr && address === '' ? (
                                <>
                                  <Text></Text>
                                </>
                              ) : (
                                <>
                                  <View>
                                    <View
                                      style={[
                                        styles.lineStyle,
                                        {borderBottomColor: colors.whiteColor},
                                      ]}
                                    />
                                    <View
                                      style={{marginBottom: moderateScale(12)}}>
                                      <CountryCodeDropdownPicker
                                        selected={selected}
                                        setSelected={setSelected}
                                        setCountryDetails={setCountry}
                                        phone={phone}
                                        setPhone={setPhone}
                                        countryCodeTextStyles={{
                                          fontSize: textScale(14),
                                          color: colors.whiteColor,
                                        }}
                                        phoneStyles={{
                                          borderColor: colors.gray1,
                                          color: colors.whiteColor,
                                          height: moderateScale(45),
                                        }}
                                        dropdownTextStyles={{
                                          color: colors.whiteColor,
                                        }}
                                        dropdownStyles={{
                                          backgroundColor: colors.blackColor,
                                        }}
                                        countryCodeContainerStyles={{
                                          backgroundColor: colors.blackColor,
                                          borderColor: colors.gray1,
                                          height: moderateScale(45),
                                        }}
                                      />
                                    </View>

                                    <TextInput
                                      style={styles.input1}
                                      placeholder="Country"
                                      placeholderTextColor={colors.gray5}
                                      value={country?.name}
                                      // editable={false}
                                      onChangeText={text =>
                                        setCountry({name: text})
                                      }
                                    />

                                    <InputComp
                                      placeholder={'FullName'}
                                      height={moderateScale(42)}
                                      value={inputs.name}
                                      // keyboardType="numeric"
                                      onChangeText={text =>
                                        handleOnchange(text, 'name')
                                      }
                                      onFocus={() => handleError(null, 'name')}
                                      error={errors.name}
                                    />

                                    <InputComp
                                      placeholder={'Address'}
                                      height={moderateScale(42)}
                                      value={inputs.address}
                                      // keyboardType="numeric"
                                      onChangeText={text =>
                                        handleOnchange(text, 'address')
                                      }
                                      onFocus={() =>
                                        handleError(null, 'address')
                                      }
                                      error={errors.address}
                                    />
                                    <InputComp
                                      placeholder={'City'}
                                      height={moderateScale(42)}
                                      value={inputs.city}
                                      // keyboardType="numeric"
                                      onChangeText={text =>
                                        handleOnchange(text, 'city')
                                      }
                                      onFocus={() => handleError(null, 'city')}
                                      error={errors.city}
                                    />
                                    <InputComp
                                      placeholder={'Zip Code'}
                                      height={moderateScale(42)}
                                      value={inputs.zip}
                                      // keyboardType="numeric"
                                      onChangeText={text =>
                                        handleOnchange(text, 'zip')
                                      }
                                      onFocus={() => handleError(null, 'zip')}
                                      error={errors.zip}
                                    />
                                  </View>
                                  <View
                                    style={{
                                      marginHorizontal: moderateScale(52),
                                      marginTop: moderateScale(8),
                                    }}>
                                    <ButtonComp
                                      disabled={loadBook}
                                      title="Book Now"
                                      isLoading={loadBook}
                                      height={moderateScale(42)}
                                      onPress={onValid}
                                    />
                                  </View>
                                </>
                              )}
                            </View>
                          </View>
                        </TouchableWithoutFeedback>
                      </ScrollView>
                    </KeyboardAvoidingView>
                  </View>
                )}
                {expandedIndex !== null && !show && (
                  <View
                    style={{
                      marginHorizontal: moderateScale(52),
                      marginTop: moderateScale(8),
                    }}>
                    {toggle === 'live' ? (
                      <ButtonComp
                        disabled={loadBook}
                        title={flagg ? 'Book Now' : 'Book Now'}
                        isLoading={loadBook}
                        height={moderateScale(42)}
                        onPress={onHandleValidate}
                      />
                    ) : (
                      <ButtonComp
                        disabled={loadBook}
                        title={flagg ? 'Watch Now' : 'Watch Now'}
                        isLoading={loadBook}
                        height={moderateScale(42)}
                        onPress={onHandleValidate}
                      />
                    )}
                  </View>
                )}

                {/* <View>
                <ButtonComp
                  title="Update"
                  isLoading={loadBook}
                  height={moderateScale(42)}
                  onPress={onHandleUpdate}
                />
                <TouchableOpacity onPress={onPressCancel}>
                  <Text
                    style={{
                      color: colors.gray5,
                      textAlign: 'center',
                      padding: moderateScale(12),
                      fontFamily: fontFamily.semiBold,
                      fontSize: textScale(14),
                    }}>
                    Cancel Booking
                  </Text>
                </TouchableOpacity>
              </View> */}
              </View>
            ) : (
              <View
                style={{
                  justifyContent: 'center',
                  padding: moderateScale(12),
                }}>
                <View
                  style={{alignItems: 'center', marginTop: moderateScale(12)}}>
                  <Congrats />
                </View>

                <Text
                  style={{
                    fontFamily: fontFamily.bold,
                    fontSize: textScale(21),
                    textAlign: 'center',
                    color: colors.whiteColor,
                    padding: moderateScale(8),
                  }}>
                  Congratulations
                </Text>
                <Text
                  style={{
                    fontFamily: fontFamily.medium,
                    fontSize: textScale(14),
                    textAlign: 'center',
                    color: colors.whiteColor,
                    padding: moderateScale(8),
                  }}>
                  Booking for this upcoming live is now secured. Likewise,
                  please revisit this page to watch live event at the scheduled
                  date & time
                </Text>
                <View style={{flex: 1, padding: moderateScale(8)}}>
                  <ButtonComp
                    title="Edit Booking"
                    onPress={() => setEdit(true)}
                  />
                </View>
              </View>
            )}
          </View>
        ) : (
          <View
            style={[
              !show ? styles.modalStyle : styles.modalStyleRoyal,
              {backgroundColor: 'rgba(0, 0, 0, 0.9)'},
            ]}>
            {!show && (
              <View style={{alignItems: 'center'}}>
                <Video
                  ref={ref => (videoPlayer.current = ref)}
                  source={{
                    uri:
                      content?.promoVideo !== null ||
                      content?.promoVideo !== undefined
                        ? content?.promoVideo
                        : videoUrl,
                  }}
                  paused={false}
                  repeat={true}
                  muted={isMuted}
                  style={{
                    width: width,
                    height: moderateScale(230),
                    borderRadius: moderateScale(20),
                    opacity: 0.6,
                  }}
                  onBuffer={onBuffer}
                  onLoadStart={onLoadStart}
                  onLoad={onLoad}
                  resizeMode="contain"
                />
                {loadvideo && (
                  <View style={styles.loaderOverlay}>
                    <ActivityIndicator
                      size={'small'}
                      color={colors.whiteColor}
                    />
                  </View>
                )}
                {/* <FastImageComp
                  url={personUrl}
                  imageStyle={{
                    width: width * 0.92,
                    height: moderateScale(230),
                    borderRadius: moderateScale(20),
                  }}
                /> */}

                <View
                  style={{
                    position: 'absolute',
                    right: moderateScale(12),
                    top: moderateScale(8),
                    paddingHorizontal: moderateScale(12),
                  }}>
                  <TouchableOpacity onPress={onPressCloseModal}>
                    <Icon
                      name="close-circle-outline"
                      size={28}
                      color={colors.themeColor}
                    />
                  </TouchableOpacity>
                </View>
                <View
                  style={{
                    position: 'absolute',
                    left: moderateScale(12),
                    top: moderateScale(8),
                    paddingHorizontal: moderateScale(18),
                  }}>
                  <Text
                    style={{
                      fontFamily: fontFamily.semiBold,
                      fontSize: textScale(16),
                      color: colors.themeColor,
                    }}>
                    {moment(content?.scheduleDate).format('DD MMMM YYYY')}
                    {' , '}
                    {content?.eventTime}
                  </Text>
                </View>
                <View
                  style={{
                    position: 'absolute',
                    left: moderateScale(12),
                    bottom: moderateScale(8),
                    paddingHorizontal: moderateScale(18),
                  }}>
                  <View
                    style={{
                      flex: 1,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: width * 0.86,
                    }}>
                    <TouchableOpacity onPress={onPressOpenDetails}>
                      <View
                        style={{
                          flexDirection: 'row',
                          gap: moderateScale(5),
                          alignItems: 'center',
                        }}>
                        {loading ? (
                          <ActivityIndicator
                            size={'small'}
                            color={colors.themeColor}
                          />
                        ) : (
                          <FastImageComp
                            url={
                              content?.user?.profileUrl !== null &&
                              content?.user?.profileUrl !== undefined
                                ? content?.user?.profileUrl
                                : personUrl
                            }
                            imageStyle={{
                              width: moderateScale(42),
                              height: moderateScale(42),
                              borderRadius: moderateScale(21),
                            }}
                          />
                        )}

                        <View>
                          <Text
                            style={[
                              styles.nameStyle,
                              {
                                fontSize: textScale(14),
                                fontFamily: fontFamily.medium,
                              },
                            ]}>
                            {content?.user?.name}
                          </Text>
                          <Text
                            style={[
                              styles.placeStyle,
                              {
                                fontSize: textScale(14),
                                fontFamily: fontFamily.regular,
                              },
                            ]}>
                            {content?.category?.name}
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={toggleMute}>
                      <Octicons
                        name={isMuted ? 'mute' : 'unmute'}
                        size={24}
                        color={colors.themeColor}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}

            <View>
              <Text
                style={{
                  fontFamily: fontFamily.semiBold,
                  fontSize: textScale(18),
                  color: colors.whiteColor,
                  textTransform: 'capitalize',
                  textAlign: 'center',
                  marginTop: show
                    ? insets.top + moderateScale(12)
                    : moderateScale(12),
                  marginBottom: moderateScale(12),
                }}>
                Select Your Ticket
              </Text>

              {!show ? (
                <>
                  <View>
                    {TicketsData.map((item, index) => (
                      <View
                        key={index}
                        style={{
                          marginHorizontal: moderateScale(16),
                          marginBottom: moderateScale(12),
                          borderWidth: 1,
                          borderColor: item.color,
                          borderRadius: moderateScale(14),
                        }}>
                        <TouchableOpacity
                          onPress={() => onPressOpenButton(item)}
                          style={[
                            styles.buttonContainer,
                            {backgroundColor: item.color},
                          ]}
                          activeOpacity={0.7}>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                            }}>
                            <View
                              style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                              }}>
                              <Icon
                                name={
                                  expandedIndex === item?.name
                                    ? 'radio-button-on'
                                    : 'radio-button-off'
                                }
                                size={24}
                                color={colors.whiteColor}
                              />
                              <Text
                                style={[
                                  styles.searchtext,
                                  {
                                    marginLeft: moderateScale(12),
                                    fontSize: textScale(14),
                                    textTransform: 'uppercase',
                                  },
                                ]}>
                                {item?.title}
                              </Text>
                            </View>

                            <MaterialIcon
                              name={
                                expandedIndex === item?.name
                                  ? 'keyboard-arrow-up'
                                  : 'keyboard-arrow-down'
                              }
                              size={28}
                              color={colors.whiteColor}
                            />
                          </View>
                        </TouchableOpacity>
                        {expandedIndex === item?.name && (
                          <Text
                            style={[
                              styles.searchtext,
                              {
                                marginLeft: moderateScale(12),
                                fontSize: textScale(14),
                                textTransform: 'lowercase',
                                width: width * 0.8,
                                marginBottom: moderateScale(8),
                                marginTop: moderateScale(8),
                              },
                            ]}>
                            <UnorderedList texts={item?.desc} />
                          </Text>
                        )}
                      </View>
                    ))}
                  </View>
                </>
              ) : (
                <View style={{padding: moderateScale(12)}}>
                  <TouchableOpacity
                    onPress={() => setShow(false)}
                    style={{
                      position: 'absolute',
                      left: moderateScale(12),
                      top: moderateScale(-24),
                    }}>
                    <Icon
                      name="arrow-back-circle-outline"
                      size={28}
                      color={colors.themeColor}
                    />
                  </TouchableOpacity>
                  <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : {}}>
                    <ScrollView
                      keyboardShouldPersistTaps={'always'}
                      style={{
                        marginBottom: moderateScale(70),
                      }}>
                      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                        <View style={{flex: 1}}>
                          {content?.gift && (
                            <Dropdown
                              style={[styles.dropdown]}
                              placeholderStyle={styles.placeholderStyle}
                              selectedTextStyle={styles.selectedTextStyle}
                              inputSearchStyle={styles.inputSearchStyle}
                              itemTextStyle={styles.itemTextStyle}
                              containerStyle={styles.containerStyle}
                              activeColor={styles.activeColor}
                              iconStyle={styles.iconStyle}
                              data={category}
                              maxHeight={200}
                              labelField="label"
                              valueField="label"
                              // search
                              // searchPlaceholder="Search..."
                              placeholder={
                                !isFocus ? 'Select Your Size' : '...'
                              }
                              value={value}
                              onFocus={() => setIsFocus(true)}
                              onBlur={() => setIsFocus(false)}
                              onChange={item => {
                                setValue(item.label);
                                setIsFocus(false);
                              }}
                            />
                          )}
                          <View
                            style={
                              {
                                // marginTop: moderateScale(12),
                                //  marginBottom: moderateScale(12),
                              }
                            }>
                            {address !== '' ? (
                              <View>
                                <Text
                                  style={[
                                    styles.price,
                                    {
                                      fontFamily: fontFamily.medium,
                                      marginBottom: moderateScale(8),
                                    },
                                  ]}>
                                  Shipping Address *
                                  <Text
                                    style={{
                                      color: colors.redColor,
                                      fontSize: textScale(12),
                                    }}>
                                    {'  '}
                                    Default
                                  </Text>
                                </Text>
                              </View>
                            ) : (
                              <TouchableOpacity
                                onPress={() => setShowAddr(!showAddr)}
                                activeOpacity={0.7}
                                style={{
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  marginBottom: moderateScale(10),
                                }}>
                                <Text
                                  style={[
                                    styles.price,
                                    {
                                      fontFamily: fontFamily.medium,
                                      marginBottom: moderateScale(8),
                                    },
                                  ]}>
                                  + Add New Address
                                </Text>
                                <MaterialIcon
                                  name={
                                    showAddr
                                      ? 'keyboard-arrow-up'
                                      : 'keyboard-arrow-down'
                                  }
                                  size={24}
                                  color={colors.whiteColor}
                                />
                              </TouchableOpacity>
                            )}
                            {!showAddr && address === '' ? (
                              <>
                                <Text></Text>
                              </>
                            ) : (
                              <>
                                <View>
                                  <View
                                    style={[
                                      styles.lineStyle,
                                      {borderBottomColor: colors.whiteColor},
                                    ]}
                                  />
                                  <View
                                    style={{marginBottom: moderateScale(12)}}>
                                    <CountryCodeDropdownPicker
                                      selected={selected}
                                      setSelected={setSelected}
                                      setCountryDetails={setCountry}
                                      phone={phone}
                                      setPhone={setPhone}
                                      countryCodeTextStyles={{
                                        fontSize: textScale(14),
                                        color: colors.whiteColor,
                                      }}
                                      phoneStyles={{
                                        borderColor: colors.gray1,
                                        color: colors.whiteColor,
                                        height: moderateScale(45),
                                      }}
                                      dropdownTextStyles={{
                                        color: colors.whiteColor,
                                      }}
                                      dropdownStyles={{
                                        backgroundColor: colors.blackColor,
                                      }}
                                      countryCodeContainerStyles={{
                                        backgroundColor: colors.blackColor,
                                        borderColor: colors.gray1,
                                        height: moderateScale(45),
                                      }}
                                    />
                                  </View>

                                  <TextInput
                                    style={styles.input1}
                                    placeholder="Country"
                                    placeholderTextColor={colors.gray5}
                                    value={country?.name}
                                    // editable={false}
                                    onChangeText={text =>
                                      setCountry({name: text})
                                    }
                                  />

                                  <InputComp
                                    placeholder={'FullName'}
                                    height={moderateScale(42)}
                                    value={inputs.name}
                                    // keyboardType="numeric"
                                    onChangeText={text =>
                                      handleOnchange(text, 'name')
                                    }
                                    onFocus={() => handleError(null, 'name')}
                                    error={errors.name}
                                  />

                                  <InputComp
                                    placeholder={'Address'}
                                    height={moderateScale(42)}
                                    value={inputs.address}
                                    // keyboardType="numeric"
                                    onChangeText={text =>
                                      handleOnchange(text, 'address')
                                    }
                                    onFocus={() => handleError(null, 'address')}
                                    error={errors.address}
                                  />
                                  <InputComp
                                    placeholder={'City'}
                                    height={moderateScale(42)}
                                    value={inputs.city}
                                    // keyboardType="numeric"
                                    onChangeText={text =>
                                      handleOnchange(text, 'city')
                                    }
                                    onFocus={() => handleError(null, 'city')}
                                    error={errors.city}
                                  />
                                  <InputComp
                                    placeholder={'Zip Code'}
                                    height={moderateScale(42)}
                                    value={inputs.zip}
                                    // keyboardType="numeric"
                                    onChangeText={text =>
                                      handleOnchange(text, 'zip')
                                    }
                                    onFocus={() => handleError(null, 'zip')}
                                    error={errors.zip}
                                  />
                                </View>
                                <View
                                  style={{
                                    marginHorizontal: moderateScale(52),
                                    marginTop: moderateScale(8),
                                  }}>
                                  <ButtonComp
                                    title="Update Now"
                                    isLoading={loadBook}
                                    height={moderateScale(42)}
                                    onPress={onValidUpdate}
                                  />
                                </View>
                              </>
                            )}
                          </View>
                        </View>
                      </TouchableWithoutFeedback>
                    </ScrollView>
                  </KeyboardAvoidingView>
                </View>
              )}
              {/* {expandedIndex !== null && !show && (
                <View
                  style={{
                    marginHorizontal: moderateScale(52),
                    marginTop: moderateScale(8),
                  }}>
                  <ButtonComp
                    title={flagg ? 'Book Now' : 'Book'}
                    isLoading={loadBook}
                    height={moderateScale(42)}
                    onPress={onHandleValidate}
                  />
                </View>
              )} */}
              {expandedIndex !== null && !show && (
                <View
                  style={{
                    marginHorizontal: moderateScale(52),
                    marginTop: moderateScale(8),
                  }}>
                  <ButtonComp
                    title="Update"
                    isLoading={loadBook}
                    height={moderateScale(42)}
                    onPress={onHandleUpdate}
                  />
                  <TouchableOpacity onPress={onPressCancel}>
                    <Text
                      style={{
                        color: colors.gray5,
                        textAlign: 'center',
                        padding: moderateScale(12),
                        fontFamily: fontFamily.semiBold,
                        fontSize: textScale(14),
                      }}>
                      Cancel Booking
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        )}
      </ModalComp>
    </WrapperContainer>
  );
};

export default PerformanceScreen;

const styles = StyleSheet.create({
  searchtext: {
    fontSize: textScale(16),
    fontFamily: fontFamily.medium,
    color: colors.whiteColor,
    textTransform: 'capitalize',
  },
  textStyle: {
    fontSize: textScale(14),
    fontFamily: fontFamily.medium,
    color: colors.whiteColor,
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  buttonContainer: {
    borderRadius: moderateScale(12),
    padding: moderateScale(10),
  },

  nameStyle: {
    fontSize: textScale(12),
    fontFamily: fontFamily.semiBold,
    color: colors.lightColor,
    textTransform: 'capitalize',
  },
  placeStyle: {
    fontSize: textScale(12),
    fontFamily: fontFamily.regular,
    color: colors.whiteColor,
    textTransform: 'capitalize',
  },
  dateStyle: {
    fontSize: textScale(12),
    fontFamily: fontFamily.bold,
    color: colors.themeColor,
  },
  btnStyle: {
    padding: moderateScale(13),
    flex: 1,
    borderRadius: moderateScale(26),
  },
  input: {
    height: moderateScale(42),
    backgroundColor: colors.blackColor,
    flex: 1,
    borderWidth: 1,
    borderColor: colors.gray1,
    borderRadius: moderateScale(26),
    paddingLeft: moderateScale(34),
    fontSize: textScale(16),
    color: colors.whiteColor,
    fontFamily: fontFamily.medium,
    marginLeft: moderateScale(7),
    marginRight: moderateScale(7),
  },
  input1: {
    height: moderateScale(44),
    borderRadius: moderateScale(12),
    color: colors.whiteColor,
    borderColor: colors.gray1,
    padding: moderateScale(12),
    fontFamily: fontFamily.medium,
    fontSize: textScale(14),
    borderWidth: 1,
    textTransform: 'capitalize',
    marginBottom: moderateScale(12),
  },
  loaderOverlay: {
    ...StyleSheet.absoluteFillObject, // Covers the entire view
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Slightly transparent black background
  },
  modalStyle: {
    // minHeight: moderateScale(480),
    height: Platform.OS === 'ios' ? moderateScale(650) : moderateScale(640),
    borderTopRightRadius: moderateScale(8),
    borderTopLeftRadius: moderateScale(8),
    paddingBottom: moderateScale(12),
  },
  modalStyleRoyal: {
    // minHeight: moderateScale(480),
    flex: 1,
    borderTopRightRadius: moderateScale(8),
    borderTopLeftRadius: moderateScale(8),
    paddingBottom: moderateScale(12),
  },
  modalStyle1: {
    padding: moderateScale(16),
    borderRadius: moderateScale(8),
  },
  price: {
    fontSize: textScale(14),
    fontFamily: fontFamily.bold,
    color: colors.whiteColor,
    borderRadius: moderateScale(4),
    paddingHorizontal: moderateScale(6),
  },
  dropdown: {
    // marginTop: moderateScale(12),
    height: moderateScale(44),
    borderColor: colors.gray1,
    borderWidth: 1,
    borderRadius: moderateScale(12),
    paddingHorizontal: 8,
    marginBottom: moderateScale(12),
  },
  placeholderStyle: {
    fontSize: 16,
    color: colors.gray5,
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
});
