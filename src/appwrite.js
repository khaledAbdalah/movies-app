import {Client, ID, Query, TablesDB} from 'appwrite';

const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const ENDPOINT = import.meta.env.VITE_APPWRITE_ENDPOINT;
const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const TABLE = import.meta.env.VITE_APPWRITE_DATABASE_TABLE;

const client = new Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID);
const tablesDB = new TablesDB(client);

export const updateSearchCount = async (searchTerm, movie) => {
    try {
        const list = await tablesDB.listRows({
            databaseId:  DATABASE_ID,
            tableId: TABLE,
            queries: [
                Query.equal('searchTerm', searchTerm)
            ]
        })

        if(list.total > 0 ){
            const record = list.rows[0];

             await tablesDB.updateRow({
                databaseId:  DATABASE_ID,
                tableId: TABLE,
                rowId: record.$id,
                data: {
                    count: record.count + 1
                }
            })

        } else {
             await tablesDB.createRow({
                databaseId:  DATABASE_ID,
                tableId: TABLE,
                rowId: ID.unique(),
                data: {
                    searchTerm: searchTerm,
                    count: 1,
                    movie_id: movie.id,
                    poster_url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                }
            })
        }

    } catch (err) {
        console.error(err);
    }
}

export const getTrendingMovies = async () => {
    try {

        const result = await tablesDB.listRows({
            databaseId: DATABASE_ID,
            tableId: TABLE,
            queries: [
                Query.limit(5),
                Query.orderDesc('count')
            ]
        });

        return result.rows;

    } catch (err) {
        console.error(err);
    }
}