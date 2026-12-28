# Document Assistant

A LangGraph document agent with a FastAPI backend and a React and TypeScript chat UI.

## Run locally

Requires Python 3.11+ and Node 22+. Put `OPENAI_API_KEY=...` in a `.env` file, then set up once:

```bash
python3 -m venv .venv
.venv/bin/pip install -r backend/requirements.txt
npm --prefix frontend install
```

Start both servers and open http://localhost:5173:

```bash
./dev.sh
```

`main.py` still runs the terminal version: `.venv/bin/python main.py`.

## Deploy

`render.yaml` runs the app as one free Render web service, with FastAPI serving the built UI. In Render, choose **New > Blueprint**, select this repo and enter your `OPENAI_API_KEY`.

Messages are limited to 10 a minute and 100 a day across all visitors (`backend/rate_limit.py`). Chats and limits are held in memory, so both reset when the server restarts.

## Tests

```bash
.venv/bin/python -m pytest backend
npm --prefix frontend test
```

## Structure

- `src/`: agent, tools and retrieval
- `backend/`: HTTP API around the agent
- `frontend/src/hooks/`: UI state and logic
- `frontend/src/components/`: presentation

## LangGraph

- **Stateful graph orchestration:** a `StateGraph` with a typed `AgentState` shared by every node
- **Intent-based routing:** conditional edges send each message to a specialized agent
- **Specialized ReAct agents:** separate Q&A, summarization and calculation agents built with `create_react_agent`
- **State reducers:** `add_messages` accumulates messages and `operator.add` accumulates the actions taken
- **Checkpointed memory:** `InMemorySaver` keeps conversation state per `thread_id`
- **Runtime configuration:** the LLM and tools are injected into nodes through `RunnableConfig`

## LangChain

- **Tool calling:** `@tool` functions for calculation, document search, document reading and collection statistics
- **Structured output:** Pydantic schemas enforced with `with_structured_output` and `response_format`
- **Prompt templates:** `PromptTemplate` and `ChatPromptTemplate`, with `MessagesPlaceholder` for chat history

## Other AI Engineering Methods

- **LLM intent classification:** returns an intent, a confidence score and reasoning
- **Agentic retrieval:** agents choose between keyword, type and amount searches to ground their answers in documents
- **Role-specific system prompts:** one per agent, with document ID citation guidelines
- **Conversation summarization:** the LLM updates a running summary and the list of active documents after each turn
- **Tool guardrails:** the calculator parses expressions into an AST and allows only basic arithmetic within set limits
- **Tool-use logging:** every tool call is saved with its input and output
