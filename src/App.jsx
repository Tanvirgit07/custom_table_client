import { useState, useEffect } from "react";
import DragAndDrop from "./components/DragAndDrop"; // Assuming DragAndDrop component is created

const App = () => {
  const [data, setData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [totalPages, setTotalPages] = useState(1);
  const [totalRows, setTotalRows] = useState(0);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const fetchData = async (page = 1, search = "", perPage = 10) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api?paginate=${perPage}&search=${search}&page=${page}`
      );
      const result = await response.json();
      setData(result.data);
      setCurrentPage(result.current_page);
      setTotalPages(result.last_page);
      setTotalRows(result.total);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, [rowsPerPage]);

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
    fetchData(1, e.target.value, rowsPerPage);
  };

  const handlePageChange = (page) => {
    fetchData(page, searchQuery, rowsPerPage);
  };

  const handleRowsPerPageChange = (e) => {
    setRowsPerPage(Number(e.target.value));
    fetchData(1, searchQuery, Number(e.target.value));
  };

  const sortData = (column) => {
    let direction = "asc";
    if (sortConfig.key === column && sortConfig.direction === "asc") {
      direction = "desc";
    }

    setSortConfig({ key: column, direction });

    const sortedData = [...data].sort((a, b) => {
      if (a[column] < b[column]) {
        return direction === "asc" ? -1 : 1;
      }
      if (a[column] > b[column]) {
        return direction === "asc" ? 1 : -1;
      }
      return 0;
    });

    setData(sortedData);
  };

  const handleMenuClick = (e) => {
    e.stopPropagation(); // Prevent triggering sorting when clicking the three dots
    // Implement additional logic for menu actions
    console.log("Menu clicked");
  };

  const startRow = (currentPage - 1) * rowsPerPage + 1;
  const endRow = Math.min(startRow + rowsPerPage - 1, totalRows);

  return (
    <div>
      <div
        style={{ padding: "20px", backgroundColor: "#1e1e1e", color: "#fff" }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: "20px",
          }}
        >
          <input
            type="text"
            placeholder="Search name..."
            value={searchQuery}
            onChange={handleSearch}
            style={{
              padding: "10px",
              width: "100%",
              maxWidth: "400px",
              borderRadius: "5px",
              border: "1px solid #444",
              backgroundColor: "#2e2e2e",
              color: "#fff",
            }}
          />

          <table
            style={{
              width: "95.2%",
              marginLeft: "6%",
              borderCollapse: "collapse",
              backgroundColor: "#2e2e2e",
              borderRadius: "8px",
              overflow: "hidden",
            }}
          >
            <thead>
              <tr style={{ textAlign: "left" }}>
                {["name", "email", "email_verified_at", "created_at", "updated_at"].map((col) => (
                  <th
                    key={col}
                    style={{
                      padding: "15px",
                      fontWeight: "bold",
                      color: "#fff",
                      cursor: "pointer",
                      position: "relative",
                    }}
                    onClick={() => sortData(col)}
                  >
                    {col.charAt(0).toUpperCase() + col.slice(1).replace(/_/g, " ")}
                    <div
                      style={{
                        position: "absolute",
                        top: "50%",
                        right: "10px",
                        transform: "translateY(-50%)",
                        cursor: "pointer",
                      }}
                      onClick={handleMenuClick}
                    >
                      ⋮ {/* Vertical dots icon */}
                    </div>
                    {sortConfig.key === col && sortConfig.direction === "asc"
                      ? "↑"
                      : sortConfig.key === col && sortConfig.direction === "desc"
                      ? "↓"
                      : "↑↓"}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.length > 0 ? (
                data.map((item) => (
                  <tr key={item.id} style={{ marginBottom: "10px" }}>
                    <td style={{ padding: "15px", color: "#fff" }}>
                      {item.name}
                    </td>
                    <td style={{ padding: "15px", color: "#fff" }}>
                      {item.email}
                    </td>
                    <td style={{ padding: "15px", color: "#fff" }}>
                      {item.email_verified_at}
                    </td>
                    <td style={{ padding: "15px", color: "#fff" }}>
                      {item.created_at}
                    </td>
                    <td style={{ padding: "15px", color: "#fff" }}>
                      {item.updated_at}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    style={{
                      padding: "15px",
                      textAlign: "center",
                      color: "#fff",
                    }}
                  >
                    No Data Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "end",
            alignItems: "center",
            gap: "20px",
            marginTop: "20px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <label style={{ color: "#fff", fontWeight: "bold" }}>
              Rows Per Page
            </label>
            <select
              value={rowsPerPage}
              onChange={handleRowsPerPageChange}
              style={{
                padding: "10px",
                backgroundColor: "#444",
                color: "#fff",
                border: "none",
                borderRadius: "5px",
              }}
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={30}>30</option>
              <option value={50}>50</option>
            </select>
            <span style={{ color: "#fff" }}>
              {startRow}-{endRow} of {totalRows}
            </span>
          </div>

          {/* Pagination controls */}
          <button
            onClick={() => handlePageChange(1)} // Go to the first page
            disabled={currentPage === 1}
            style={{
              padding: "10px 20px",
              backgroundColor: "#444",
              color: "#fff",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            {"|<"}
          </button>

          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            style={{
              padding: "10px 20px",
              backgroundColor: "#444",
              color: "#fff",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            {"<"}
          </button>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            style={{
              padding: "10px 20px",
              backgroundColor: "#444",
              color: "#fff",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            {">"}
          </button>

          <button
            onClick={() => handlePageChange(totalPages)} // Go to the last page
            disabled={currentPage === totalPages}
            style={{
              padding: "10px 20px",
              backgroundColor: "#444",
              color: "#fff",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            {">|"}
          </button>
        </div>
      </div>

      <div>
        <DragAndDrop />
      </div>
    </div>
  );
};

export default App;

