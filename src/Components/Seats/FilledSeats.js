import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  mediaDevices,
  RTCIceCandidate,
  RTCPeerConnection,
  RTCSessionDescription,
  RTCView,
} from 'react-native-webrtc';
import {useSocket} from '../../context/SocketProvider';
import peer from '../../services/peer';
import RtcView from './RtcView';
import LocalStreamView from './LocalStreamView';
import RemoteStreamView from './RemoteStreamView';

const config = {
  iceServers: [
    {
      urls: [
        'stun:stun.l.google.com:19302',
        'stun:global.stun.twilio.com:3478',
      ],
    },
  ],
};

const FilledSeats = ({
  userAtSeat,
  currentUserId,
  currentUserIsHost,
  onPressLeave,
  onPressRemove,
  onPressVideo,
  onPressAudio,
  usersInSubRoom,
  currentRoom,
  startVideoStream,
  stopVideoStream,
  userStreams,
  localStream,
}) => {
  const isCurrentUser = userAtSeat.id === currentUserId;
  const [isAudio, setIsAudio] = React.useState(userAtSeat.isAudio);
  const [isVideo, setIsVideo] = React.useState(userAtSeat.isVideo);
  // const peerConnections = useRef({});
  // const peerConnection = useRef(new RTCPeerConnection());
  // const [userStreams, setUserStreams] = useState([]);
  // const [localStream, setLocalStream] = useState(null);
  // const [remoteStream, setRemoteStream] = useState(null);
  const socket = useSocket();
  const isOffer = userAtSeat.offer !== null;
  const isAnswer = userAtSeat.answer !== null;
  const isCandidate = userAtSeat.candidate !== null;

  // console.log('localStream ====>', localStream);
  // console.log('userStreams ====>', userStreams);
  // // Show the remove button if:
  // 1. The current user is the host and the seat does not belong to them
  // 2. OR the seat belongs to the current user (can see their own leave button)
  const showRemoveButton = currentUserIsHost && !isCurrentUser;
  const showLeaveButton =
    isCurrentUser || (currentUserIsHost && !isCurrentUser);

  // const startWebRtc = useCallback(async () => {
  //   try {
  //     if (!localStream) {
  //       console.error('localStream is null, aborting WebRTC setup.');
  //       return;
  //     }

  //     const pc = new RTCPeerConnection(config);
  //     peerConnections.current[socket.id] = pc;

  //     pc.onicecandidate = event => {
  //       if (event.candidate) {
  //         socket.emit('candidate', {
  //           roomName: currentRoom,
  //           candidate: event.candidate,
  //           targetSeat: userAtSeat.seatNumber,
  //         });
  //       }
  //     };

  //     pc.ontrack = event => {
  //       setUserStreams(prevUsers => {
  //         const newUsers = [...prevUsers];
  //         newUsers[userAtSeat.seatNumber] = {
  //           seatNumber: userAtSeat.seatNumber,
  //           stream: event.streams[0],
  //         };
  //         return newUsers;
  //       });
  //     };

  //     localStream.getTracks().forEach(track => {
  //       pc.addTrack(track, localStream);
  //     });

  //     const offer = await pc.createOffer();
  //     await pc.setLocalDescription(offer);

  //     socket.emit('offer', {
  //       roomName: currentRoom,
  //       offer: pc.localDescription,
  //       targetSeat: userAtSeat.seatNumber,
  //     });
  //   } catch (error) {
  //     console.error('Error starting WebRTC: ', error);
  //   }
  // }, [localStream, socket, currentRoom, userAtSeat.seatNumber]);

  // const onPressVideoOn = async () => {
  //   const s = await mediaDevices.getUserMedia({audio: true, video: true});
  //   setLocalStream(s);

  //   s.getTracks().forEach(track => peerConnection.current.addTrack(track, s));

  //   const offer = await peerConnection.current.createOffer();
  //   await peerConnection.current.setLocalDescription(offer);

  //   socket.emit('offer', {
  //     roomName: currentRoom,
  //     targetSeat: userAtSeat.seatNumber,
  //     offer: offer,
  //     socketId: socket.id,
  //   });

  //   peerConnection.current.onicecandidate = ({candidate}) => {
  //     if (candidate) {
  //       socket.emit('candidate', {
  //         roomName: currentRoom,
  //         targetSeat: userAtSeat.seatNumber,
  //         candidate: candidate,
  //         socketId: socket.id,
  //       });
  //     }
  //   };

  //   peerConnection.current.ontrack = event => {
  //     setRemoteStream(event.streams[0]);
  //   };

  //   // socket.on('offer', async data => {
  //   //   const {offer, from} = data;
  //   //   const pc = new RTCPeerConnection(config);
  //   //   peerConnections.current[from] = pc;

  //   //   await pc.setRemoteDescription(new RTCSessionDescription(offer));
  //   //   const answer = await pc.createAnswer();
  //   //   await pc.setLocalDescription(answer);

  //   //   const userData = usersInSubRoom.filter(user => user.id === from);

  //   //   if (userData.length > 0) {
  //   //     socket.emit('answer', {
  //   //       roomName: currentRoom,
  //   //       answer: pc.localDescription,
  //   //       targetSeat: userData[0].seatNumber,
  //   //     });
  //   //   }

  //   //   pc.onicecandidate = event => {
  //   //     if (event.candidate && userData.length > 0) {
  //   //       socket.emit('candidate', {
  //   //         roomName: currentRoom,
  //   //         candidate: event.candidate,
  //   //         targetSeat: userData[0].seatNumber,
  //   //       });
  //   //     }
  //   //   };

  //   //   pc.ontrack = event => {
  //   //     console.log('========>', event.streams[0]);
  //   //     setUserStreams(prevUsers => {
  //   //       const newUsers = [...prevUsers];
  //   //       newUsers[userData[0].seatNumber] = {
  //   //         seatNumber: userData[0].seatNumber,
  //   //         stream: event.streams[0],
  //   //       };
  //   //       return newUsers;
  //   //     });
  //   //   };

  //   //   s.getTracks().forEach(track => {
  //   //     pc.addTrack(track, s);
  //   //   });
  //   // });
  // };

  const handlePress = () => {
    if (isCurrentUser) {
      onPressLeave(userAtSeat.id);
    } else if (showRemoveButton) {
      onPressRemove(userAtSeat.id);
    }
  };

  const handleToggleVideo = async () => {
    const newVideoState = !isVideo;
    setIsVideo(newVideoState);
    onPressVideo(newVideoState, userAtSeat.id, userAtSeat.seatNumber);
  };

  const handleToggleAudio = () => {
    const newAudioState = !isAudio;
    setIsAudio(newAudioState);
    onPressAudio(newAudioState, userAtSeat.id);
  };

  React.useEffect(() => {
    if (isVideo) {
      startVideoStream();
    } else {
      stopVideoStream();
    }
  }, [isVideo]);

  React.useEffect(() => {
    setIsAudio(userAtSeat.isAudio);
    setIsVideo(userAtSeat.isVideo);
    // if (userAtSeat.isVideo) {
    //   startVideoStream();
    // }
  }, [userAtSeat.isAudio, userAtSeat.isVideo]);

  // const handleReceiveOffer = async offer => {
  //   try {
  //     await peerConnection.current.setRemoteDescription(
  //       new RTCSessionDescription(offer),
  //     );
  //     const answer = await peerConnection.current.createAnswer();
  //     await peerConnection.current.setLocalDescription(answer);
  //     socket.emit('answer', {
  //       roomName: currentRoom,
  //       targetSeat: userAtSeat.seatNumber,
  //       answer: answer,
  //       socketId: socket.id,
  //     });
  //   } catch (error) {
  //     console.error('Error handling offer:', error);
  //   }
  // };

  // const handleReceiveAnswer = async answer => {
  //   try {
  //     await peerConnection.current.setRemoteDescription(
  //       new RTCSessionDescription(answer),
  //     );
  //   } catch (error) {
  //     console.error('Error handling answer:', error);
  //   }
  // };

  // const handleReceiveIceCandidate = async candidate => {
  //   try {
  //     await peerConnection.current.addIceCandidate(
  //       new RTCIceCandidate(candidate),
  //     );
  //   } catch (error) {
  //     console.error('Error adding received ice candidate', error);
  //   }
  // };

  // useEffect(() => {
  //   if(isAnswer) {
  //     handleReceiveAnswer(userAtSeat.answer);
  //   }
  // }, [isAnswer]);

  // useEffect(() => {
  //   if (isOffer) {
  //     handleReceiveOffer(userAtSeat.offer);
  //   }
  //   if(isCandidate) {
  //     handleReceiveIceCandidate(userAtSeat.candidate);
  //   }
  // }, [isOffer, isCandidate]);

  // useEffect(() => {
  //   if (userAtSeat && localStream) {
  //     startWebRtc();
  //   }
  // }, [userAtSeat, localStream, startWebRtc]);

  // useEffect(() => {
  //   socket.on('answer', data => {
  //     const {answer, from} = data;
  //     const pc = peerConnections.current[from];
  //     if (pc) {
  //       pc.setRemoteDescription(new RTCSessionDescription(answer));
  //     }
  //   });

  //   socket.on('candidate', data => {
  //     const {candidate, from} = data;
  //     const pc = peerConnections.current[from];
  //     if (pc) {
  //       pc.addIceCandidate(new RTCIceCandidate(candidate));
  //     }
  //   });

  //   return () => {
  //     Object.values(peerConnections.current).forEach(pc => pc.close());
  //     socket.off('answer');
  //     socket.off('candidate');
  //   };
  // }, [socket]);

  return (
    <>
      <View style={styles.container}>
        {userAtSeat.id === currentUserId ? (
          <LocalStreamView
            isVideo={isVideo}
            localStream={localStream}
            userName={userAtSeat.userName[0]}
          />
        ) : (
          <RemoteStreamView
            isVideo={isVideo}
            userStreams={userStreams}
            userName={'Q'}
          />
        )}
      </View>
      {showLeaveButton && (
        <TouchableOpacity style={styles.close} onPress={handlePress}>
          <Ionicons name={'close-circle'} size={24} color="red" />
        </TouchableOpacity>
      )}
      <View style={styles.mediaButtonCon}>
        {isCurrentUser && (
          <TouchableOpacity onPress={handleToggleAudio}>
            <Ionicons
              name={isAudio ? 'mic' : 'mic-off'}
              size={20}
              color="white"
            />
          </TouchableOpacity>
        )}
        {isCurrentUser && (
          <TouchableOpacity style={styles.videoBtn} onPress={handleToggleVideo}>
            <Ionicons
              name={isVideo ? 'videocam' : 'videocam-off'}
              size={20}
              color="white"
            />
          </TouchableOpacity>
        )}
      </View>
    </>
  );
};

export default FilledSeats;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  close: {
    position: 'absolute',
    right: 2,
    top: 2,
  },
  mediaButtonCon: {
    position: 'absolute',
    left: 5,
    bottom: 0,
    flexDirection: 'row',
  },
  videoBtn: {
    marginHorizontal: 5,
  },
});

//  {/* {isVideo ? ( */}
//  <>
//  {/* {userAtSeat.id === currentUserId && localStream && (
//    <RTCView
//      streamURL={localStream.toURL()}
//      style={styles.videoContainer}
//      objectFit="cover"
//    />
//  )} */}
//  {/* <View style={styles.videoContainer}>

//  </View> */}
// {/* </>
// ) : (
// <View style={styles.nameContainer}>
//  <Text style={styles.name}>{userAtSeat.userName[0]}</Text>
// </View>
// )} */}

// {/* {userStreams.length > 0 &&
// userStreams.map((user, idx) => (
//  // <RtcView seatStream={user} key={idx} />
//  // <RTCView
//  //   streamURL={user.toURL()}
//  //   style={styles.videoContainer}
//  //   objectFit="cover"
//  //   key={idx}
//  // />
//  <View style={styles.videoContainer}></View>
// ))} */}

// {/* {!isVideo && (
// <View style={styles.nameContainer}>
//  <Text style={styles.name}>{userAtSeat.userName[0]}</Text>
// </View>
// )} */}
