import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import colors from '../../../styles/colors';
import {moderateScale, textScale, width} from '../../../styles/responsiveSize';
import fontFamily from '../../../styles/fontFamily';
import HeaderComp from '../../../components/Header';
import {useNavigation} from '@react-navigation/native';
import axiosInstance from '../../../utils/axiosInstance';
import {useSelector} from 'react-redux';
import NotFound from '../../../components/NotFound';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import CryptoJS from 'react-native-crypto-js';
import {showError} from '../../../utils/helperFunctions';
import {EMAIL_KEY} from '@env';
const AccountDetailsScreen = () => {
  const navigation = useNavigation();
  const [toggle, setToggle] = useState('follower');
  const bottomTabBarHeight = useBottomTabBarHeight();
  const userData = useSelector(state => state.auth.userData);
  const [tabs, setTabs] = useState('1');
  const [loadingFollower, setLoadingFollower] = useState(false);
  const [loadingFollowing, setLoadingFollowing] = useState(false);
  const [followers, setFollowers] = useState([]);
  const [pageFollow, setPageFollower] = useState(1);
  const [hasmorefollower, setHasMoreDataFollower] = useState(true);
  const [refreshingFollow, setRefreshingFollow] = useState(false);
  const [following, setFollowing] = useState([]);
  const [pageFollowing, setPageFollowing] = useState(1);
  const [hasmorefollowing, setHasMoreDataFollowing] = useState(true);
  const [refreshingFollowing, setRefreshingFollowing] = useState(false);
  const [blocked, setBlocked] = useState([]);
  const [loadingBlocked, setLoadingBlocked] = useState(false);
  const [pageBlocked, setPageBlocked] = useState(1);
  const [hasmoreBlocked, setHasMoreDataBlocked] = useState(true);
  const [refreshingBlocked, setRefreshingBlocked] = useState(false);
  const onPressTab = useCallback(val => {
    if (val === '1') {
      setToggle('follower');
    }
    if (val === '2') {
      setToggle('following');
    }
    if (val === '3') {
      setToggle('block');
    }
    setTabs(val);
  }, []);

  const fetchFollowersApi = useCallback(
    async pageNumber => {
      setLoadingFollower(true);

      try {
        const res = await axiosInstance.get(
          `user/getAllFollowers?userId=${
            userData ? userData?.data?._id : null
          }&limit=12&page=${pageNumber}`, // Use passed offset value
        );
        if (res && res.data) {
          let follow = res.data.data;

          if (follow.length > 0) {
            setFollowers(prevData => [...prevData, ...follow]);
            setPageFollower(pageNumber);
          } else {
            setHasMoreDataFollower(false); // No more data to load
          }
        }
      } catch (error) {
      } finally {
        setLoadingFollower(false);
      }
    },
    [userData],
  );
  const onRefreshFollower = useCallback(async () => {
    setRefreshingFollow(true);
    setPageFollower(1);
    setHasMoreDataFollower(true);
    setFollowers([]);
    fetchFollowersApi(1).finally(() => setRefreshingFollow(false));
  }, [fetchFollowersApi]);

  const onRefreshFollowing = useCallback(async () => {
    setRefreshingFollowing(true);
    setPageFollowing(1);
    setHasMoreDataFollowing(true);
    setFollowing([]);
    fetchFollowingApi(1).finally(() => setRefreshingFollowing(false));
  }, [fetchFollowingApi]);

  const onRefreshBlocked = useCallback(async () => {
    setRefreshingBlocked(true);
    setPageBlocked(1);
    setHasMoreDataBlocked(true);
    setBlocked([]);
    fetchBlockedApi(1).finally(() => setRefreshingBlocked(false));
  }, [fetchBlockedApi]);

  const fetchFollowingApi = useCallback(
    async pageNumber => {
      setLoadingFollowing(true);

      try {
        const res = await axiosInstance.get(
          `user/getAllFollowing?userId=${
            userData ? userData?.data?._id : null
          }&limit=12&page=${pageNumber}`, // Use passed offset value
        );
        if (res && res.data) {
          let followingg = res.data.data;

          if (followingg.length > 0) {
            setFollowing(prevData => [...prevData, ...followingg]);
            setPageFollowing(pageNumber);
          } else {
            setHasMoreDataFollowing(false); // No more data to load
          }
        }
      } catch (error) {
      } finally {
        setLoadingFollowing(false);
      }
    },
    [userData],
  );

  const fetchBlockedApi = useCallback(
    async pageNumber => {
      setLoadingBlocked(true);

      try {
        const res = await axiosInstance.get(
          `user/getAllBlockUser?userId=${
            userData ? userData?.data?._id : null
          }&limit=12&page=${pageNumber}`, // Use passed offset value
        );
        if (res && res.data) {
          let followingg = res.data.data;

          if (followingg.length > 0) {
            setBlocked(prevData => [...prevData, ...followingg]);
            setPageBlocked(pageNumber);
          } else {
            setHasMoreDataBlocked(false); // No more data to load
          }
        }
      } catch (error) {
      } finally {
        setLoadingBlocked(false);
      }
    },
    [userData],
  );
  const renderFooterFollower = () => {
    if (!loadingFollower) return null;
    return <ActivityIndicator size="large" color={colors.themeColor} />;
  };

  const loadMoreDataFollower = () => {
    if (!loadingFollower && hasmorefollower) {
      fetchFollowersApi(pageFollow + 1);
    }
  };

  const renderFooterFollowing = () => {
    if (!loadingFollowing) return null;
    return <ActivityIndicator size="large" color={colors.themeColor} />;
  };

  const loadMoreDataFollowing = () => {
    if (!loadingFollowing && hasmorefollowing) {
      fetchFollowingApi(pageFollowing + 1);
    }
  };

  const renderFooterBlocked = () => {
    if (!loadingBlocked) return null;
    return <ActivityIndicator size="large" color={colors.themeColor} />;
  };

  const loadMoreDataBlocked = () => {
    if (!loadingBlocked && hasmoreBlocked) {
      fetchBlockedApi(pageBlocked + 1);
    }
  };
  useEffect(() => {
    fetchFollowersApi(1);
    fetchFollowingApi(1);
    fetchBlockedApi(1);
  }, [fetchBlockedApi, fetchFollowersApi, fetchFollowingApi]);

  const renderItemFollower = ({item, index}) => {
    let bytes = CryptoJS.AES.decrypt(item?.email, EMAIL_KEY);
    let originalText = bytes.toString(CryptoJS.enc.Utf8);
    return (
      <View style={{flex: 1, justifyContent: 'center'}}>
        <View
          style={{
            padding: moderateScale(12),
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <Text
            style={{
              color: colors.whiteColor,
              fontFamily: fontFamily.medium,
              fontSize: textScale(16),
              width: width / 3,
            }}>
            {index + 1}. {'  '}
            {item?.name}
          </Text>
          <Text
            style={{
              color: colors.themeColor,
              fontFamily: fontFamily.medium,
              fontSize: textScale(16),
              width: width / 1.75,
            }}>
            {originalText}
          </Text>
        </View>
      </View>
    );
  };

  const renderItemFollowing = ({item, index}) => {
    let bytes = CryptoJS.AES.decrypt(item?.email, EMAIL_KEY);
    let originalText = bytes.toString(CryptoJS.enc.Utf8);
    return (
      <View style={{flex: 1, justifyContent: 'center'}}>
        <View
          style={{
            padding: moderateScale(12),
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <Text
            style={{
              color: colors.whiteColor,
              fontFamily: fontFamily.medium,
              fontSize: textScale(16),
              width: width / 3,
            }}>
            {index + 1}. {'  '}
            {item?.name}
          </Text>
          <Text
            style={{
              color: colors.themeColor,
              fontFamily: fontFamily.medium,
              fontSize: textScale(16),
              width: width / 1.75,
            }}>
            {originalText}
          </Text>
        </View>
      </View>
    );
  };

  const renderItemBlocked = ({item, index}) => {
    const onhandleBlocked = val => {
      const payload = {
        userId: userData?.data?._id,
        userToUnblockId: val?._id,
      };
      axiosInstance
        .post('user/unblockUser', payload)
        .then(res => {
          if (res && res.data) {
            if (res.data.status) {
              console.log('res', res.data);
              onRefreshBlocked();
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
    };
    return (
      <View style={{flex: 1, justifyContent: 'center'}}>
        <View
          style={{
            padding: moderateScale(14),
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <Text
            style={{
              color: colors.whiteColor,
              fontFamily: fontFamily.medium,
              fontSize: textScale(16),
            }}>
            {index + 1}. {'  '}
            {item?.name}
          </Text>
          <TouchableOpacity onPress={() => onhandleBlocked(item)}>
            <Text
              style={{
                color: colors.themeColor,
                fontFamily: fontFamily.medium,
                fontSize: textScale(16),
              }}>
              Unblocked
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <WrapperContainer style={{paddingVertical: moderateScale(12)}}>
      <HeaderComp
        title={'Account Details'}
        back
        onPress={() => navigation.goBack()}
      />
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
          <Text style={styles.textStyle}>Followers</Text>
        </TouchableOpacity>
        <TouchableOpacity
          // disabled={loadingpast}
          onPress={() => onPressTab('2')}
          style={[
            styles.btnStyle,
            {backgroundColor: tabs === '2' ? colors.green : colors.tabs},
          ]}>
          <Text style={styles.textStyle}>Following</Text>
        </TouchableOpacity>
        <TouchableOpacity
          // disabled={loadingpast}
          onPress={() => onPressTab('3')}
          style={[
            styles.btnStyle,
            {backgroundColor: tabs === '3' ? colors.green : colors.tabs},
          ]}>
          <Text style={styles.textStyle}>Blocked</Text>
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
            data={followers}
            refreshControl={
              <RefreshControl
                refreshing={refreshingFollow}
                onRefresh={onRefreshFollower}
              />
            }
            renderItem={renderItemFollower}
            ListFooterComponent={renderFooterFollower}
            ListEmptyComponent={<NotFound message="No Follower" />}
            onEndReached={loadMoreDataFollower}
            onEndReachedThreshold={0.5}
            keyExtractor={(item, index) => 'key' + index}
          />
        ) : tabs === '2' ? (
          <FlatList
            data={following}
            refreshControl={
              <RefreshControl
                refreshing={refreshingFollowing}
                onRefresh={onRefreshFollowing}
              />
            }
            renderItem={renderItemFollowing}
            ListFooterComponent={renderFooterFollowing}
            ListEmptyComponent={<NotFound message="No Following" />}
            onEndReached={loadMoreDataFollowing}
            onEndReachedThreshold={0.5}
            keyExtractor={(item, index) => 'key' + index}
          />
        ) : (
          <FlatList
            data={blocked}
            refreshControl={
              <RefreshControl
                refreshing={refreshingBlocked}
                onRefresh={onRefreshBlocked}
              />
            }
            renderItem={renderItemBlocked}
            ListFooterComponent={renderFooterBlocked}
            ListEmptyComponent={<NotFound message="No Blocked User" />}
            onEndReached={loadMoreDataBlocked}
            onEndReachedThreshold={0.5}
            keyExtractor={(item, index) => 'key' + index}
          />
        )}
      </View>
    </WrapperContainer>
  );
};

export default AccountDetailsScreen;

const styles = StyleSheet.create({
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
  btnStyle: {
    padding: moderateScale(13),
    flex: 1,
    borderRadius: moderateScale(26),
  },
});
