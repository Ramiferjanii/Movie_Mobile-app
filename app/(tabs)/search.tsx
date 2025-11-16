import MovieCard from "@/components/MovieCard";
import SearchBar from "@/components/SearchBar";
import { icons } from "@/constants/icons";
import { images } from "@/constants/images";
import { fetchMovies } from "@/services/api";
import { updateSearchCount } from "@/services/appWrite";
import useFetch from "@/services/useFetch";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, Text, View } from "react-native";
const Search = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const {
    data: movies,
    loading,
    error,
    refetch: loadMovies,
    reset,
  } = useFetch(() => fetchMovies({ query: searchQuery }), false);

  useEffect(() => {
    const timeoutId = setTimeout(async () => {
      if (searchQuery.trim()) {
        await loadMovies();
      } else {
        reset();
      }
    }, 700);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  // Separate useEffect to handle search count update when movies data changes
  useEffect(() => {
    if (movies?.[0] && movies?.length > 0) {
      updateSearchCount(searchQuery, movies[0]);
    }
  }, [movies]);

  return (
    <View className="flex-1 bg-primary ">
      <Image
        source={images.bg}
        className="flex-1 absolute w-full z-0 "
        resizeMode="cover"
      />
      <FlatList
        data={movies}
        renderItem={({ item }) => <MovieCard {...item} />}
        keyExtractor={(item) => item.id.toString()}
        numColumns={3}
        className="px-5"
        columnWrapperStyle={{
          justifyContent: "flex-start",
          gap: 16,
          marginVertical: 16,
        }}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListHeaderComponent={
          <>
            <View className="w-full flex-row justify-center mt-20 items-center  ">
              <Image
                source={icons.logo}
                className="w-10 h-10 "
                resizeMode="contain"
              />
            </View>
            <View className="my-5">
              <SearchBar
                placeholder="Search Movie ... "
                value={searchQuery}
                onChangeText={(text: string) => setSearchQuery(text)}
              />
              {loading && (
                <ActivityIndicator
                  size="large"
                  color="#0000FF"
                  className="mt-10 self-center"
                />
              )}
              {error && (
                <Text className="text-red-500 px-5 my-3 ">
                  Something went wrong !! {error?.message}
                </Text>
              )}
            </View>
            {!loading && !error && searchQuery.trim() && movies?.length > 0 && (
              <Text className="text-xl text-white font-bold">
                {" "}
                Search results for {""}
                <Text className="text-accent"> {searchQuery} </Text>
              </Text>
            )}
          </>
        }
        ListEmptyComponent={
          !loading && !error ? (
            <View className="mt-10 p-5">
              <Text className="text-center text-gray-500">
                No movies found for {searchQuery}
              </Text>
            </View>
          ) : null
        }
      />
    </View>
  );
};

export default Search;
