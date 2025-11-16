import MovieCard from "@/components/MovieCard";
import { icons } from "@/constants/icons";
import { images } from "@/constants/images";
import { fetchMovieDetails } from "@/services/api";
import { getSavedMovies } from "@/services/appWrite";
import useFetch from "@/services/useFetch";
import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  View,
} from "react-native";
import "../globals.css";

interface SavedMovieWithId extends Movie {
  documentId: string;
}

const saved = () => {
  const [savedMovies, setSavedMovies] = useState<SavedMovieWithId[]>([]);
  const [loadingMovies, setLoadingMovies] = useState(false);

  const {
    data: savedMovieIds,
    loading: loadingIds,
    error: idsError,
    refetch: refetchSavedIds,
  } = useFetch(getSavedMovies, true);

  useEffect(() => {
    const fetchSavedMoviesDetails = async () => {
      if (!savedMovieIds || savedMovieIds.length === 0) {
        setSavedMovies([]);
        return;
      }

      setLoadingMovies(true);
      try {
        const movieDetailsPromises = savedMovieIds.map((savedMovie) =>
          fetchMovieDetails(savedMovie.movie_id.toString())
        );
        const movieDetails = await Promise.all(movieDetailsPromises);
        // Convert MovieDetails to Movie format for MovieCard and include documentId
        const movies: SavedMovieWithId[] = movieDetails
          .map((details, index) => {
            if (!details || !savedMovieIds[index]) return null;
            return {
              id: details.id,
              title: details.title,
              adult: details.adult,
              backdrop_path: details.backdrop_path || "",
              genre_ids: details.genres?.map((g) => g.id) || [],
              original_language: details.original_language,
              original_title: details.original_title,
              overview: details.overview || "",
              popularity: details.popularity,
              poster_path: details.poster_path || "",
              release_date: details.release_date,
              video: details.video,
              vote_average: details.vote_average,
              vote_count: details.vote_count,
              documentId: savedMovieIds[index].$id,
            };
          })
          .filter((movie): movie is SavedMovieWithId => movie !== null);
        setSavedMovies(movies);
      } catch (error) {
        console.error("Error fetching saved movie details:", error);
        setSavedMovies([]);
      } finally {
        setLoadingMovies(false);
      }
    };

    fetchSavedMoviesDetails();
  }, [savedMovieIds]);

  const handleRefresh = async () => {
    await refetchSavedIds();
  };

  // Refresh saved movies when the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      refetchSavedIds();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  );

  const isLoading = loadingIds || loadingMovies;
  const hasError = idsError;
  const hasMovies = savedMovies.length > 0;

  return (
    <View className="flex-1 bg-primary">
      <Image source={images.bg} className="absolute w-full z-0" />
      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#0000FF" />
        </View>
      ) : hasError ? (
        <View className="flex-1 justify-center items-center px-5">
          <Text className="text-red-500 text-center">
            Something went wrong! {hasError?.message}
          </Text>
        </View>
      ) : !hasMovies ? (
        <View className="flex-1 justify-center items-center px-10">
          <Image
            source={icons.save}
            className="size-20 mb-5"
            tintColor="#666"
          />
          <Text className="text-gray-500 text-base text-center">
            No saved movies yet
          </Text>
          <Text className="text-gray-400 text-sm text-center mt-2">
            Save movies to see them here
          </Text>
        </View>
      ) : (
        <FlatList
          data={savedMovies}
          renderItem={({ item }) => (
            <MovieCard
              {...item}
              hideSaveButton={true}
              showDeleteButton={true}
              documentId={item.documentId}
              onDelete={handleRefresh}
            />
          )}
          keyExtractor={(item) => item.id.toString()}
          numColumns={3}
          className="px-5"
          contentContainerStyle={{ paddingTop: 80, paddingBottom: 100 }}
          columnWrapperStyle={{
            justifyContent: "flex-start",
            gap: 20,
            paddingRight: 5,
            marginBottom: 10,
          }}
          ListHeaderComponent={
            <View className="mb-5">
              <Image
                source={icons.logo}
                className="w-12 h-10 mb-5 mx-auto"
              />
              <Text className="text-lg text-white font-bold">
                Saved Movies ({savedMovies.length})
              </Text>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

export default saved;
