import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import HoriZontalLine from '../Line/HoriZontalLine';
import socketManager from '../../services/SocketManager';
import axiosInstance from '../../../../../utils/axiosInstance';
import {useSelector} from 'react-redux';
import colors from '../../../../../styles/colors';

const InviteModal = ({
  isVisible,
  onInvited,
  userList,
  userInSubRooms,
  onBack,
  initialUsers,
}) => {
  const userData = useSelector(state => state.auth.userData);
  const [followerList, setFollowerList] = useState([]);
  // const [initialUsers, setInitialUsers] = useState([]);
  // const [isLoading, setIsLoading] = useState(false);

  const getFollowersList = useCallback(() => {
    axiosInstance
      .get(`user/getAllFollowerWithFollowing?userId=${userData?.data?._id}`)
      .then(res => {
        if (res.data.status) {
          const result = res.data.data.data;
          setFollowerList(result);
          // setIsLoading(false);
        }
      })
      .catch(error => {
        console.log('e', error);
      });
  }, [userData?.data?._id]);

  useEffect(() => {
    // if (initialUsers) {
    getFollowersList();
    // }
  }, [getFollowersList, initialUsers]);

  useEffect(() => {
    // Listen for sub-room error events from the server

    // socketManager.getAllUsersForInvite(users => {
    //   console.log(users);
    //   setIsLoading(true);
    //   setInitialUsers(users);
    // });

    socketManager.onInvitedError(errorMessage => {
      Alert.alert('Error', errorMessage); // Display the error message to the user
    });

    // Cleanup on component unmount
    return () => {
      socketManager.socket.off('invited-error');
      // socketManager.socket.off('all-users');
    };
  }, []);

  const renderItem = ({item}) => {
    console.log('item', item);
    console.log('initialUsers', initialUsers);

    const followUser =
      initialUsers &&
      initialUsers.length > 0 &&
      initialUsers.find(user => user?.userId === item?.commonUserDetails?._id);

    const activeUser =
      followUser &&
      initialUsers &&
      initialUsers.length > 0 &&
      initialUsers.find(user => user?.initialId === followUser?.initialId);

    const InSubRoomUser =
      userInSubRooms &&
      userInSubRooms.length > 0 &&
      userInSubRooms.some(user => user?.userSocketId === followUser?.initialId);

    if (InSubRoomUser || !activeUser) {
      return null;
    }

    return (
      <>
        {!followUser?.liveCreator && (
          <>
            <View style={styles.btnContainer}>
              <Text style={styles.name}>{item?.commonUserDetails?.name}</Text>
              <TouchableOpacity
                style={styles.button}
                onPress={() =>
                  onInvited(
                    item?.commonUserDetails?.username,
                    followUser?.initialId,
                  )
                }>
                <Text style={styles.text}>Invite</Text>
              </TouchableOpacity>
            </View>
            <HoriZontalLine containerStyle={styles.line} />
          </>
        )}
      </>
    );
  };

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="slide"
      onRequestClose={onBack}>
      <TouchableWithoutFeedback onPress={onBack}>
        <View style={styles.modalContainer}>
          <TouchableWithoutFeedback>
            <View style={styles.contentContainer}>
              <HoriZontalLine containerStyle={styles.dash} />
              <Text style={styles.heading}>Invite Your Friends</Text>
              <FlatList
                data={followerList.length > 0 && followerList}
                renderItem={renderItem}
                keyExtractor={(item, index) => index.toString()}
                showsVerticalScrollIndicator={false}
              />
              {/* {isLoading && (
                <ActivityIndicator size={'small'} color={colors.themeColor} />
              )} */}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default InviteModal;

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    width: '100%',
    height: 400,
    backgroundColor: 'white',
  },
  dash: {
    width: 50,
    height: 2,
    backgroundColor: 'gold',
    alignSelf: 'center',
    borderRadius: 1,
    marginBottom: 10,
  },
  heading: {
    textAlign: 'center',
    fontSize: 16,
    color: '#000',
    fontWeight: '900',
    marginBottom: 10,
  },
  btnContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 10,
  },
  button: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    backgroundColor: 'gold',
    borderRadius: 5,
  },
  name: {
    fontSize: 14,
    color: '#000',
    fontWeight: '700',
  },
  text: {
    fontSize: 13,
    color: '#000',
    fontWeight: '600',
  },
  line: {
    width: '100%',
    height: 2,
    backgroundColor: 'lightgrey',
    borderRadius: 1,
  },
});
