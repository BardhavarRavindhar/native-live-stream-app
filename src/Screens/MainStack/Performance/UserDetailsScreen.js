import {
  ActivityIndicator,
  FlatList,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  LayoutAnimation,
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
import Verified from '../../../assets/svgs/verified.svg';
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
import HeaderComp from '../../../components/Header';
import webRTCManagerLive from '../LiveStreaming/services/WebRTCManagerLive';
const imgUrl = '../../../assets/images/jamrack.png';

const UserDetailsScreen = ({route}) => {
  const {user, serchId} = route.params;
  const {
    setLocalStream,
    setMyData,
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

  const navigation = useNavigation();
  const [showPassModalSm, setShowPassModalSm] = useState(false);
  const [loadingFollow, setLoadingFollow] = useState(false);
  const [follow, setFollow] = useState(false);
  const [count, setCount] = useState(null);
  const [isBlocked, setIsBlocked] = useState(user?.isBlock);
  const [pasts, setPastsLives] = useState([]);
  const [loadingmore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingmorepast, setLoadingMorepast] = useState(false);
  const [hasMorepast, setHasMorepast] = useState(true);

  let myId = userData.data._id === user?.searchUser?._id;
  let profileUrl = user?.searchUser.profileUrl;

  const fetchUpcomingEvents = useCallback(
    async pageNumber => {
      setLoading(true);
      try {
        const res = await axiosInstance.get(
          `content/upcomingEvents?userId=${serchId}&limit=10&page=${pageNumber}&type=Personal`,
        );
        if (res && res.data) {
          console.log('res', res.data);

          if (pageNumber === 1) {
            setUpcomingLives(res.data.data.result);
          } else {
            setUpcomingLives(prevLives => [
              ...prevLives,
              ...res.data.data.result,
            ]);
          }
          setHasMore(res.data.data.result.length === 10);
        }
      } catch (error) {
      } finally {
        setLoading(false);
      }
    },
    [serchId],
  );

  const fetchPastEvents = useCallback(
    async pageNumber => {
      try {
        const res = await axiosInstance.get(
          `content/PastEvents?userId=${serchId}&limit=10&page=${pageNumber}&type=Personal`,
        );
        if (res && res.data) {
          // console.log('resp', res.data.data.result);
          if (pageNumber === 1) {
            setPastsLives(res.data.data.result);
          } else {
            setPastsLives(prevLives => [...prevLives, ...res.data.data.result]);
          }
          setHasMorepast(res.data.data.result.length === 10);
        }
      } catch (error) {
      } finally {
        setLoadingPast(false);
      }
    },
    [serchId],
  );

  const handleLoadMoreLive = () => {
    setLoadingMore(true);
    if (hasMore && !loading) {
      setPageLive(prevPage => prevPage + 1);
      fetchUpcomingEvents(pagelive + 1);
    } else {
      setLoadingMore(false);
    }
  };

  const handleLoadMorePast = () => {
    setLoadingMorepast(true);
    if (hasMorepast && !loadingpast) {
      setPagePast(prevPage => prevPage + 1);
      fetchPastEvents(pagePast + 1);
    } else {
      setLoadingMorepast(false);
    }
  };
  const renderFooter = () => {
    if (!loadingmore) return null;
    return (
      <View style={{alignItems: 'center', justifyContent: 'center', flex: 1}}>
        <ActivityIndicator size="small" color={colors.themeColor} />
      </View>
    );
  };

  const renderFooterPast = () => {
    if (!loadingmorepast) return null;
    return (
      <View style={{alignItems: 'center', justifyContent: 'center', flex: 1}}>
        <ActivityIndicator size="small" color={colors.themeColor} />
      </View>
    );
  };

  const onRefreshLive = useCallback(async () => {
    setLoadingMore(false);
    setLoading(true);
    setUpcomingLives([]);
    fetchUpcomingEvents(1).finally(() => setLoading(false));
  }, [fetchUpcomingEvents]);

  const onRefreshPast = useCallback(async () => {
    setLoadingMorepast(false);
    setLoadingPast(true);
    setPastsLives([]);
    fetchPastEvents(1).finally(() => setLoadingPast(false));
  }, [fetchPastEvents]);

  useEffect(() => {
    fetchUpcomingEvents(1);
    fetchPastEvents(1);
  }, [fetchPastEvents, fetchUpcomingEvents]);

  const handleOnchange = (text, input) => {
    setInputs(prevState => ({...prevState, [input]: text}));
  };

  const handleError = (error, input) => {
    setErrors(prevState => ({...prevState, [input]: error}));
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

  const category = [{label: 'Small'}, {label: 'Medium'}, {label: 'Large'}];

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const onPressBloack = useCallback(async () => {
    const payload = {
      userId: userData?.data?._id,
      userToBlockId: user?.searchUser?._id,
    };
    axiosInstance
      .post('user/blockUser', payload)
      .then(res => {
        if (res && res.data) {
          if (res.data.status) {
            console.log('res', res.data);
            showSucess(res.data.data.message);
            setIsBlocked(true);
            setShowPassModalSm(false);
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
  }, [user, userData]);

  const onPressUnBloack = useCallback(async () => {
    const payload = {
      userId: userData?.data?._id,
      userToUnblockId: user?.searchUser?._id,
    };
    axiosInstance
      .post('user/unblockUser', payload)
      .then(res => {
        if (res && res.data) {
          if (res.data.status) {
            console.log('res', res.data);
            showSucess(res.data.data.message);
            setIsBlocked(false);
            setShowPassModalSm(false);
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
  }, [user, userData]);

  const getFollowersCount = useCallback(async () => {
    try {
      const res = await axiosInstance.get(
        `/user/getTotalFollowersAndFollowingCount?userId=${user?.searchUser?._id}`,
      );
      if (res && res.data) {
        let respp = res.data.data;
        setCount(respp);
        //  console.log('res', respp);
      }
    } catch (error) {}
  }, [user?.searchUser?._id]);

  const getUserRequest = async () => {
    try {
      setLoadingFollow(true);
      const res = await axiosInstance.get(
        `/user/checkIfFollowing?userId=${userData.data._id}&followId=${user.searchUser._id}`,
      );
      if (res && res.data) {
        let respp = res.data.data;
        console.log('res', res.data);
        setFollow(respp);
        setLoadingFollow(false);
      }
    } catch (error) {}
  };

  const onPressFollow = useCallback(() => {
    setLoadingFollow(true);
    const payload = {
      followId: user.searchUser._id,
      userId: userData.data._id,
    };

    axiosInstance
      .post('user/followUser', payload)
      .then(res => {
        if (res && res.data) {
          // console.log('res', res.data);
          socketManager.initialConnection(userData.data._id);
          setLoadingFollow(false);
          getUserRequest();
          getFollowersCount();
        }
      })
      .catch(err => {
        if (err && err.response && err.response.data) {
          console.log('err', err.response.data);
          let errResp = err.response.data;
          showError(errResp.message);
        }
      });
  }, [
    getFollowersCount,
    getUserRequest,
    user.searchUser._id,
    userData.data._id,
  ]);

  const onPressUnFollow = useCallback(() => {
    setLoadingFollow(true);
    const payload = {
      unfollowId: user.searchUser._id,
      userId: userData.data._id,
    };

    axiosInstance
      .post('user/unfollowUser', payload)
      .then(res => {
        if (res && res.data) {
          // console.log('res', res.data);
          setLoadingFollow(false);
          getUserRequest();
          getFollowersCount();
        }
      })
      .catch(err => {
        if (err && err.response && err.response.data) {
          console.log('err', err.response.data);
          let errResp = err.response.data;
          showError(errResp.message);
        }
      });
  }, [
    getFollowersCount,
    getUserRequest,
    user.searchUser._id,
    userData.data._id,
  ]);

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
  useEffect(() => {
    const calculateTimeLeft = () => {
      const eventDateTime = moment(showDDate, 'DD/MM/YYYY').set({
        hour: moment(modalTime, 'h:mm A').hour(),
        minute: moment(modalTime, 'h:mm A').minute(),
        second: 0,
      });

      const now = moment();
      const diff = eventDateTime.diff(now);

      if (diff > 0 && diff <= 3600000) {
        const duration = moment.duration(diff);

        setTimeLeft({
          hours: duration.hours(),
          minutes: duration.minutes(),
          seconds: duration.seconds(),
        });
      } else {
        //  console.log('else');
        // const mainRoom = 'main-room';
        // socketManager.createMainRoom(mainRoom);
        setTimeLeft(null);
      }
    };

    // const mainRoom = 'main-room';
    // socketManager.createMainRoom(mainRoom);

    calculateTimeLeft();

    const interval = setInterval(() => {
      calculateTimeLeft();
    }, 1000);

    return () => clearInterval(interval);
  }, [modalTime, showDDate]);

  const onLoadStart = () => {
    setLoadVideo(true);
  };

  const onLoad = data => {
    setLoadVideo(false);
  };
  const onBuffer = ({isBuffering}) => {
    setLoadVideo(isBuffering);
  };

  const onPressCloseModal = () => {
    setShowPassModal(false);
    setEdit(false);
    setShow(false);
    setExpandedIndex(null);
  };
  const onPressOpenDetails = () => {
    setShowPassModal(false);
    // setLoading(true);
    // axiosInstance
    //   .get(
    //     `content/getUserCompleteDetails?userId=${userData?.data?._id}&searchId=${content?.userId}`,
    //   )
    //   .then(response => {
    //     setLoading(false);
    //     setShowPassModal(false);
    //     navigation.navigate('userdetails', {
    //       user: response.data.data,
    //       serchId: content?.userId,
    //     });
    //   });
  };

  const onHandleOKPress = useCallback(() => {
    onRefreshLive();
    onRefreshPast();
    setShowPassModalConfirm(false);
  }, [onRefreshLive, onRefreshPast]);

  useEffect(() => {
    getUserRequest();
    getFollowersCount();
  }, [isFocused]);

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

  const onPressPastLives = useCallback(
    async data => {
      console.log('handlePastLiveCard', data);
      setIsPastCreator(true);
      if (data?.videoStatus !== 'Complete') {
        showError('Video Uploading in background , Please Wait !');
      } else {
        const result = await axiosInstance.get(
          `content/getAllVideoUrl?contentId=${data?._id}`,
        );

        if (result && result.status) {
          const urls = result?.data?.data?.url;
          navigation.navigate('creatorPastLive', {data: urls});
        }
      }
    },
    [navigation, setIsPastCreator],
  );
  const renderItemPastreater = ({item, index}) => {
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => onPressPastLives(item)}
        style={{paddingHorizontal: 5, alignItems: 'center'}}>
        <FastImageComp
          url={item?.thumbImage !== undefined ? item?.thumbImage : CoverUrl}
          imageStyle={{
            width: moderateScale(105),
            height: moderateScale(105),
            borderRadius: moderateScale(8),
            borderWidth: 1,
            borderColor: colors.themeColor,
          }}
        />
        {/* <View
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: colors.blackOpacity50,
            overflow: 'hidden',
          }}>
          <Text
            style={[
              styles.dateStyle,
              {
                marginLeft: moderateScale(12),
              },
            ]}>
            {localDate}
          </Text>
        </View> */}
      </TouchableOpacity>
    );
  };
  const renderItemLiveCreater = ({item, index}) => {
    // const date = moment(item.scheduleDate);
    const utcDateTime = momentTz.utc(item?.completeTime);
    const localTimeZone = momentTz.tz.guess();
    const convertedLocalTime = utcDateTime.clone().tz(localTimeZone);
    const localDate = convertedLocalTime.format('DD/MM/YYYY');
    const showDate = convertedLocalTime.format('DD/MMM/YYYY');
    const localTime = convertedLocalTime.format('h:mm A');

    // const formattedDate = date.format('DD MMM YYYY');

    const onPressGOLive = async contentVal => {
      //  console.log('contentVal', contentVal._id);

      setMyData({
        id: contentVal?._id,
        eventTime: contentVal?.eventTime,
        scheduleDate: contentVal?.scheduleDate,
        mainRoom: contentVal?.mainRoom,
        localDate: localDate,
        localTime: localTime,
      });
      // const isWithinOneHour = isEventWithinOneHour(
      //   contentVal?.eventTime,
      //   contentVal?.scheduleDate,
      // );

      // const mainRoom = 'main-room';
      const stream = await webRTCManagerLive.startLocalStream();
      setLocalStream(stream);

      // navigation.navigate('goLive');

      if (socketManager.isConnected()) {
        if (
          contentVal?.mainRoom &&
          contentVal?.createrId !== socketManager.socket.id
        ) {
          console.log('createMainRoomif');

          socketManager.createMainRoom(
            contentVal?.mainRoom,
            userData?.data?._id,
            false,
          );
        }
      } else if (!socketManager.isConnected()) {
        socketManager.reconnectSocket();
        if (
          contentVal?.mainRoom &&
          contentVal?.createrId !== socketManager.socket.id
        ) {
          console.log('createMainRoomrlif');
          socketManager.createMainRoom(
            contentVal?.mainRoom,
            userData?.data?._id,
            false,
          );
        }
      }
      navigation.navigate('goLive');
    };

    return (
      <TouchableOpacity
        onPress={() => onPressGOLive(item)}
        activeOpacity={0.8}
        style={{paddingHorizontal: 5, alignItems: 'center'}}>
        <FastImageComp
          url={item?.thumbImage !== undefined ? item?.thumbImage : CoverUrl}
          imageStyle={{
            width: moderateScale(105),
            height: moderateScale(105),
            borderRadius: moderateScale(8),
            borderWidth: 1,
            borderColor: colors.themeColor,
          }}
        />
        <View
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: colors.blackOpacity50,
            overflow: 'hidden',
          }}>
          <Text
            style={[
              styles.dateStyle,
              {
                marginLeft: moderateScale(12),
              },
            ]}>
            {showDate}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };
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

      // console.log('isWithinOneHour', isWithinOneHour);

      // if (userData === undefined) {
      //   showError('Please Login to See Tickets and Live Events');
      //   return;
      // }
      setLoadingLive({[index]: true});
      setToggle('live');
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
                if (
                  !isWithinOneHour?.isWithinOneHour &&
                  isWithinOneHour.uniqueKey === null
                ) {
                  showError(`Event Time is ${localTime} But Not Yet Started`);
                } else {
                  setContent(contentVal);
                  setModalDate(showDate);
                  setShowDate(localDate);
                  setModalTime(localTime);
                  setExpandedIndex(res.data.data.ticketType);
                  setFlag(true);
                  setIsEvent(false);
                  setShowPassModal(true);
                }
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
      setLoadPast({[index]: true});
      setToggle('past');
      try {
        const res = await axiosInstance.get(
          `/content/isContentBuyed?userId=${userData?.data?._id}&contentId=${data._id}`,
        );
        if (res && res.data) {
          if (res.data.status) {
            let typeTicket = res.data.data.ticketType;
            let myTicket = getTicketValue(typeTicket);

            setIsPastCreator(true);
            navigation.navigate('pastStream', {
              data: data?.videoUrl,
              tcType: myTicket,
            });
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

  const onCheckUserBlock = useCallback(() => {
    if (!isBlocked) {
      setShowPassModalSm(true);
    } else {
      showError('User Is Blocked');
    }
  }, [isBlocked]);
  return (
    <WrapperContainer style={{padding: moderateScale(12)}}>
      {!myId ? (
        <HeaderComp
          title={'Palace'}
          back
          onPress={() => navigation.goBack()}
          menu
          onPressMenu={onCheckUserBlock}
        />
      ) : (
        <HeaderComp
          title={'Palace'}
          // settings
          back
          onPress={() => navigation.goBack()}
          // onPressSettings={() => navigation.navigate('settings')}
        />
      )}

      <View
        style={{
          flexDirection: 'row',
          gap: 10,
          marginTop: moderateScale(12),
        }}>
        <View>
          <FastImageComp
            url={
              profileUrl !== null && profileUrl !== undefined
                ? profileUrl
                : personUrl
            }
            imageStyle={{
              width: moderateScale(100),
              height: moderateScale(100),
              borderRadius: moderateScale(12),
              borderWidth: 1,
              borderColor: colors.themeColor,
              // marginTop: moderateScaleVertical(10),
            }}
          />
          {/* <View style={{position: 'absolute', bottom: 0, right: 0}}>
            <View
              style={{
                backgroundColor: colors.blackColor,
                borderRadius: moderateScale(50),
                borderWidth: 1,
                borderColor: colors.themeColor,
              }}>
              <PlusProfile />
            </View>
          </View> */}
        </View>
        <View>
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
            <Text
              style={{
                fontFamily: fontFamily.semiBold,
                color: colors.whiteColor,
                fontSize: textScale(16),
                maxWidth: width / 2,
              }}>
              {user?.searchUser?.name}
            </Text>

            {info?.isVerified === 'Verified' && <Verified />}
          </View>
          {count != null && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: moderateScale(12),
              }}>
              <Text
                style={{
                  fontFamily: fontFamily.semiBold,
                  color: colors.gray6,
                  fontSize: textScale(14),
                }}>
                Fans &nbsp;{' '}
                <Text
                  style={{
                    fontFamily: fontFamily.semiBold,
                    color: colors.whiteColor,
                    fontSize: textScale(14),
                  }}>
                  {!isBlocked ? count?.followersCount : 0}
                </Text>
              </Text>
            </View>
          )}
          {!isBlocked ? (
            <View style={{position: 'absolute', bottom: moderateScale(4)}}>
              {!loadingFollow && !myId && (
                <View style={{position: 'absolute', bottom: moderateScale(4)}}>
                  <TouchableOpacity
                    onPress={follow ? onPressUnFollow : onPressFollow}
                    activeOpacity={0.8}
                    style={{
                      backgroundColor: colors.themeColor,
                      width: moderateScale(160),
                      borderRadius: moderateScale(6),
                      padding: 5,
                    }}>
                    <Text
                      style={{
                        textAlign: 'center',
                        color: colors.whiteColor,
                        fontFamily: fontFamily.bold,
                        fontSize: textScale(12),
                      }}>
                      {follow ? 'Following' : 'Follow'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ) : (
            <View style={{position: 'absolute', bottom: moderateScale(4)}}>
              <TouchableOpacity
                onPress={isBlocked ? onPressUnBloack : onPressBloack}
                activeOpacity={0.8}
                style={{
                  backgroundColor: colors.themeColor,
                  width: moderateScale(160),
                  borderRadius: moderateScale(6),
                  padding: 5,
                }}>
                <Text
                  style={{
                    textAlign: 'center',
                    color: colors.whiteColor,
                    fontFamily: fontFamily.bold,
                    fontSize: textScale(12),
                  }}>
                  {isBlocked ? 'Unblock' : 'Block'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
      {/* <Text
        style={[
          styles.labelStyle,
          {marginTop: moderateScale(16), marginBottom: moderateScale(16)},
        ]}>
        About
      </Text>
      <View>
        <FlatList
          data={Abouts}
          horizontal
          renderItem={renderItemAbout}
          keyExtractor={(item, index) => 'key' + index}
        />
      </View> */}
      {!isBlocked ? (
        <View>
          <Text
            style={[
              styles.labelStyle,
              {marginTop: moderateScale(16), marginBottom: moderateScale(16)},
            ]}>
            Upcoming Lives
          </Text>
          {loading ? (
            <ActivityIndicator size="large" color={colors.themeColor} />
          ) : (
            <View>
              <FlatList
                data={lives}
                horizontal
                renderItem={!myId ? renderItemUpcoming : renderItemLiveCreater}
                scrollEnabled={lives.length > 2}
                keyExtractor={(item, index) => 'key' + index}
                onEndReached={handleLoadMoreLive}
                onEndReachedThreshold={0.5}
                ListFooterComponent={renderFooter}
                ListEmptyComponent={
                  <Text
                    style={{
                      textTransform: 'capitalize',
                      fontFamily: fontFamily.medium,
                      fontSize: textScale(14),
                      color: colors.themeColor,
                    }}>
                    No Lives Found
                  </Text>
                }
              />
            </View>
          )}
          <Text
            style={[
              styles.labelStyle,
              {marginTop: moderateScale(16), marginBottom: moderateScale(16)},
            ]}>
            Past Lives
          </Text>
          {loadingpast ? (
            <ActivityIndicator size="large" color={colors.themeColor} />
          ) : (
            <FlatList
              data={pasts}
              horizontal
              scrollEnabled={pasts.length > 2}
              renderItem={!myId ? renderItemPast : renderItemPastreater}
              keyExtractor={(item, index) => 'key' + index}
              onEndReached={handleLoadMorePast}
              onEndReachedThreshold={0.5}
              ListFooterComponent={renderFooterPast}
              ListEmptyComponent={
                <Text
                  style={{
                    textTransform: 'capitalize',
                    fontFamily: fontFamily.medium,
                    fontSize: textScale(14),
                    color: colors.themeColor,
                  }}>
                  No Past Lives Found
                </Text>
              }
            />
          )}
        </View>
      ) : (
        <View
          style={{flex: 0.8, alignItems: 'center', justifyContent: 'center'}}>
          <Text
            style={{
              color: colors.themeColor,
              fontFamily: fontFamily.semiBold,
              fontSize: textScale(16),
            }}>
            User Is Blocked
          </Text>
        </View>
      )}
      <ModalComp
        key={'2'}
        animationIn="fadeInUp"
        animationOut="fadeOut"
        isVisible={showPassModalSm}
        hasBackdrop={true}
        backdropOpacity={0.8}
        backdropColor={'rgba(0, 0, 0, 0.8)'}
        // onBackdropPress={() => setShowPassModal(false)}
        style={{margin: 0, justifyContent: 'flex-end'}}
        avoidKeyboard>
        <View
          style={{
            ...styles.modalStyleSm,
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
                onPress={() => setShowPassModalSm(false)}
              />
            </View>
            <View
              style={{
                padding: moderateScale(12),
                marginTop: moderateScale(12),
              }}>
              {/* <View style={styles.lineStyle} /> */}
              <View style={[styles.ModalTextColor, {color: colors.redColor}]} />
              <TouchableOpacity onPress={onPressBloack}>
                <Text style={[styles.ModalTextColor, {color: colors.redColor}]}>
                  Block
                </Text>
              </TouchableOpacity>
              <View style={styles.lineStyle} />
              <Text style={styles.ModalTextColor}>Report</Text>
              <View style={styles.lineStyle} />
              <Text style={styles.ModalTextColor}>Copy Profile URL</Text>
              <View style={styles.lineStyle} />
              <Text style={styles.ModalTextColor}>Share this profile</Text>
            </View>
          </View>
        </View>
      </ModalComp>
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
        key={'3'}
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
                    {timeLeft !== null && (
                      <Text
                        style={{
                          fontFamily: fontFamily.semiBold,
                          fontSize: textScale(16),
                          color: colors.themeColor,
                        }}>
                        {`${timeLeft?.hours}h ${timeLeft?.minutes}m ${timeLeft?.seconds}s`}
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
                                      title="Book Now"
                                      disabled={loadBook}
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

export default UserDetailsScreen;

const styles = StyleSheet.create({
  labelStyle: {
    fontFamily: fontFamily.semiBold,
    color: colors.whiteColor,
    fontSize: textScale(18),
  },
  dateStyle: {
    fontSize: textScale(12),
    fontFamily: fontFamily.bold,
    color: colors.themeColor,
  },

  modalStyleSm: {
    borderTopRightRadius: moderateScale(8),
    borderTopLeftRadius: moderateScale(8),
    paddingBottom: moderateScale(moderateScale(32)),
  },
  lineStyle: {
    width: width * 0.9,
    height: 1,
    backgroundColor: colors.gray5,
    opacity: 0.4,
    margin: moderateScale(14),
  },
  ModalTextColor: {
    fontFamily: fontFamily.medium,
    fontSize: textScale(16),
    textAlign: 'center',
    color: colors.whiteColor,
  },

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
