// track the searches made by a user
import { Client, Databases, ID, Query } from "appwrite";

const DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID!;
const COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_MOVIES_COLLECTION_ID!;
const client = new Client()
  .setEndpoint("https://cloud.appwrite.io/v1")
  .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!);

const database = new Databases(client);
export const updateSearchCount = async (query: string, movie: Movie) => {
  try {
    const result = await database.listDocuments(DATABASE_ID, COLLECTION_ID, [
      Query.equal("searchTerm", query),
    ]);
    if (result.documents.length > 0) {
      const existingMovie = result.documents[0];
      await database.updateDocument(
        DATABASE_ID,
        COLLECTION_ID,
        existingMovie.$id,
        {
          count: existingMovie.count + 1,
        }
      );
    } else {
      await database.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), {
        searchTerm: query,
        movie_id: movie.id,
        count: 1,
        title: movie.title,
        poster_url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
      });
    }
    // check if a record of that search has already been stored
    // if a document is found increment the search field
    // if no document is found we need to create a new document in appwrite database
  } catch (error) {
    console.error("Error updating search count:", error);
    throw error;
  }
};

export const getTrendingMovies = async (): Promise<
  TrendingMovie[] | undefined
> => {
  try {
    const result = await database.listDocuments(DATABASE_ID, COLLECTION_ID, [
      Query.limit(5),
      Query.orderDesc("count"),
    ]);
    return result.documents as unknown as TrendingMovie[];
  } catch (error) {
    console.error("Error fetching trending movies:", error);
    throw error;
  }
};

export const isMovieSaved = async (movieId: number): Promise<{
  isSaved: boolean;
  documentId?: string;
}> => {
  try {
    const result = await database.listDocuments(DATABASE_ID, COLLECTION_ID, [
      Query.equal("movie_id", movieId),
    ]);
    const savedMovie = result.documents.find(
      (doc) => !doc.searchTerm || doc.searchTerm === ""
    );
    return {
      isSaved: !!savedMovie,
      documentId: savedMovie?.$id,
    };
  } catch (error) {
    console.error("Error checking if movie is saved:", error);
    return { isSaved: false };
  }
};

export const saveMovie = async (movie: Movie) => {
  try {
    // Check if movie is already saved
    const { isSaved } = await isMovieSaved(movie.id);
    if (isSaved) {
      throw new Error("Movie is already saved");
    }

    const result = await database.createDocument(
      DATABASE_ID,
      COLLECTION_ID,
      ID.unique(),
      {
        searchTerm: "", // Empty string to distinguish from search history
        movie_id: movie.id,
        title: movie.title,
        poster_url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
        count: 0, // Set count to 0 for saved movies (not search history)
      }
    );
    return result;
  } catch (error) {
    console.error("Error saving movie:", error);
    throw error;
  }
};

export const getSavedMovies = async (): Promise<
  { movie_id: number; title: string; $id: string }[] | undefined
> => {
  try {
    // Get all documents and filter those without searchTerm (saved movies)
    const result = await database.listDocuments(DATABASE_ID, COLLECTION_ID);
    const savedMovies = result.documents.filter(
      (doc) => !doc.searchTerm || doc.searchTerm === ""
    );
    return savedMovies.map((doc) => ({
      movie_id: doc.movie_id,
      title: doc.title,
      $id: doc.$id,
    })) as { movie_id: number; title: string; $id: string }[];
  } catch (error) {
    console.error("Error fetching saved movies:", error);
    throw error;
  }
};

export const deleteSavedMovie = async (documentId: string) => {
  try {
    await database.deleteDocument(DATABASE_ID, COLLECTION_ID, documentId);
  } catch (error) {
    console.error("Error deleting saved movie:", error);
    throw error;
  }
};

export const unsaveMovie = async (movieId: number) => {
  try {
    const { documentId } = await isMovieSaved(movieId);
    if (documentId) {
      await deleteSavedMovie(documentId);
    }
  } catch (error) {
    console.error("Error unsaving movie:", error);
    throw error;
  }
};