import React, { useEffect } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '@/navigation/types';
import { useFrameStore } from '@/stores/frameStore';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function FramesScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const { frames, fetchFrames, createTasks } = useFrameStore();

  useEffect(() => {
    void fetchFrames();
  }, [fetchFrames]);

  return (
    <View style={styles.container}>
      <Button mode="contained" icon="plus" onPress={() => navigation.navigate('Planning')} style={styles.createButton}>
        新建规划
      </Button>
      <FlatList
        data={frames}
        keyExtractor={(item) => item.frameId}
        ListEmptyComponent={<Text style={styles.empty}>暂无规划框架</Text>}
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <Card.Title title={item.frameName} subtitle={`${new Date(item.startTime).toLocaleDateString()} - ${new Date(item.endTime).toLocaleDateString()}`} />
            <Card.Content>
              <Text>{item.milestoneList.length}个里程碑</Text>
            </Card.Content>
            <Card.Actions>
              <Button onPress={() => void createTasks(item.frameId)}>生成日程</Button>
            </Card.Actions>
          </Card>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  createButton: {
    margin: 16,
    borderRadius: 8
  },
  card: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 8
  },
  empty: {
    textAlign: 'center',
    marginTop: 40
  }
});
