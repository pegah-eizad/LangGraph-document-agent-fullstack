import backend.chat_service
from retrieval import SimulatedRetriever
from tools import create_document_statistics_tool


class NullLogger:
    def log_tool_use(self, *args):
        pass


def test_statistics_report_totals_per_document_type():
    output = create_document_statistics_tool(SimulatedRetriever(), NullLogger()).invoke({})
    assert "Total Amount (invoice documents only): $305,800.00" in output
    assert "Total Amount (contract documents only): $180,000.00" in output
    assert "Total Amount (all document types combined): $488,250.00" in output
