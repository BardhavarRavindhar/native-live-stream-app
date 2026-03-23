import {
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import React from 'react';
import {addImage} from '../../Helper/Images';
import OccupiedSeats from './OccupiedSeats';
import socketManager from '../../services/SocketManager';

const CreateUserSeat = ({noOfSeats, onPress, userInSubRoom, localStream, remoteStreams}) => {
  const emptyArray = Array.from({length: noOfSeats});
  const screenWidth = Dimensions.get('window').width;
  const screenHeight = Dimensions.get('window').height / 2.3;
  const numColumns = 2;
  const numRows = Math.ceil(emptyArray.length / numColumns);
  const itemHeight = screenHeight / numRows;

  const renderItem = ({index}) => {
    const userAtSeat = userInSubRoom.find(user => user.seatNumber === index);
    const currentUser = userInSubRoom.find(user => user.userSocketId === socketManager.socket.id);
    return (
      <View
        style={[
          styles.itemContainer,
          {width: screenWidth / numColumns, height: itemHeight},
        ]}>
        {userAtSeat ? (
          <OccupiedSeats 
             userAtSeat={userAtSeat}
             currentUser={currentUser}
             currentUserId={socketManager.socket.id}
             remoteStreams={remoteStreams}
             localStream={localStream}
          />
        ) : (
          <TouchableOpacity onPress={() => onPress(index)}>
            <Image source={addImage} />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <FlatList
      data={emptyArray}
      renderItem={renderItem}
      keyExtractor={(item, index) => index.toString()}
      numColumns={numColumns}
      scrollEnabled={false}
    />
  );
};

export default CreateUserSeat;

const styles = StyleSheet.create({
  itemContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    borderWidth: 1,
    borderColor: 'gold',
  },
});
