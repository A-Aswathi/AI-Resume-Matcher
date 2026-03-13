from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sentence_transformers import SentenceTransformer


class HybridMatcher:

    def __init__(self):

        self.vectorizer = TfidfVectorizer(max_features=5000)

        # self.semantic_model = SentenceTransformer(
        #     "all-MiniLM-L6-v2"
        # )


    def compute_hybrid(self, job_text, resumes):

        corpus = [job_text] + resumes

        tfidf = self.vectorizer.fit_transform(corpus)

        keyword_scores = cosine_similarity(
            tfidf[0:1],
            tfidf[1:]
        )[0]


        # embeddings = self.semantic_model.encode(corpus)

        # semantic_scores = cosine_similarity(
        #     [embeddings[0]],
        #     embeddings[1:]
        # )[0]


        # hybrid_scores = (
        #     0.5 * keyword_scores +
        #     0.5 * semantic_scores
        # )

        return keyword_scores