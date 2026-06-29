// Seed the database with a demo author and a few AI articles.
// Run with:  npm run seed
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const posts = [
  {
    title: "What Are Large Language Models, Really?",
    excerpt:
      "A friendly, jargon-free introduction to LLMs — how they predict the next token, why scale matters, and what they can and cannot do.",
    tags: "LLM, Basics, NLP",
    coverImage:
      "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1200&q=80",
    content: `## The big idea

A **large language model** (LLM) is a neural network trained to predict the next word (or "token") in a sequence. That sounds simple — but at a large enough scale, this single objective produces models that can write code, summarize documents and hold a conversation.

## Why scale matters

As we increase three things together — **data**, **parameters** and **compute** — model quality improves in a surprisingly smooth way. These are often called *scaling laws*.

- More data → broader knowledge
- More parameters → more capacity to store patterns
- More compute → the ability to actually learn from all of it

## What they're good at

1. Drafting and rewriting text
2. Summarizing long content
3. Answering questions from context
4. Translating between languages and code

## What to watch out for

LLMs can **hallucinate** — confidently state things that are not true. Always verify important facts, and give the model good context when accuracy matters.

> The model doesn't "know" facts the way a database does. It predicts plausible text. Design around that.`,
  },
  {
    title: "Prompt Engineering: 7 Patterns That Actually Work",
    excerpt:
      "Stop guessing. These seven repeatable prompting patterns will make your AI outputs more reliable, structured and useful.",
    tags: "Prompting, LLM, Tips",
    coverImage:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&q=80",
    content: `Good prompting is less about magic words and more about **clear instructions**. Here are seven patterns worth memorizing.

## 1. Give a role
Tell the model who it is: *"You are a senior data engineer..."*

## 2. Show, don't just tell
Provide one or two examples of the input/output you want (few-shot prompting).

## 3. Ask for a format
Request JSON, a table, or bullet points explicitly.

## 4. Let it think
For hard problems, ask the model to reason step by step before answering.

## 5. Set constraints
Word limits, tone, what to avoid — be specific.

## 6. Provide context
Paste the relevant document instead of relying on the model's memory.

## 7. Iterate
Treat the first answer as a draft. Refine with follow-ups.

Master these and you'll get consistently better results.`,
  },
  {
    title: "RAG Explained: Giving AI Access to Your Own Data",
    excerpt:
      "Retrieval-Augmented Generation lets language models answer questions using your private documents. Here's how it works end to end.",
    tags: "RAG, Architecture, Embeddings",
    coverImage:
      "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&q=80",
    content: `## The problem
LLMs only know what they saw during training. They can't read your company wiki or last week's PDF.

## The solution: RAG
**Retrieval-Augmented Generation** fixes this by fetching relevant text and feeding it to the model at query time.

### The pipeline
1. **Chunk** your documents into small pieces.
2. **Embed** each chunk into a vector.
3. **Store** vectors in a vector database.
4. On a question, **retrieve** the most similar chunks.
5. **Augment** the prompt with those chunks and generate an answer.

### Why it's powerful
- No retraining needed
- Answers stay up to date
- You can cite sources

RAG is the backbone of most "chat with your docs" products today.`,
  },
];

async function main() {
  const email = "demo@synapse.blog";
  const author = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name: "Synapse Team",
      bio: "Sharing clear, practical writing about artificial intelligence.",
      passwordHash: await bcrypt.hash("demo1234", 10),
    },
  });

  for (const p of posts) {
    const slug = slugify(p.title);
    await prisma.post.upsert({
      where: { slug },
      update: {},
      create: { ...p, slug, authorId: author.id, published: true },
    });
  }

  console.log("✅ Seeded demo author (demo@synapse.blog / demo1234) and", posts.length, "posts.");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
