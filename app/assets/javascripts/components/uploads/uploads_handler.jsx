import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import ReactPaginate from 'react-paginate';

import UploadList from './upload_list.jsx';
import MultiSelectField from '../common/multi_select_field.jsx';

import {
  receiveUploads as receiveUploadsAction,
  sortUploads as sortUploadsAction,
  setView as setViewAction,
  setUploadFilters as setUploadFiltersAction,
  setUploadMetadata as setUploadMetadataAction
} from '../../actions/uploads_actions.js';

import { LIST_VIEW, GALLERY_VIEW, TILE_VIEW } from '../../constants';
import { getStudentUsers, getFilteredUploads } from '../../selectors';

const UPLOADS_PER_PAGE = 100;

const UploadsHandler = ({
  course_id,
  course,
  uploads,
  selectedUploads,
  loadingUploads,
  view,
  students,
  selectedFilters,
  receiveUploads = receiveUploadsAction,
  sortUploads = sortUploadsAction,
  setView = setViewAction,
  setUploadFilters = setUploadFiltersAction,
  setUploadMetadata = setUploadMetadataAction
}) => {
  const [offset, setOffset] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageCount, setPageCount] = useState(Math.ceil(selectedUploads.length / UPLOADS_PER_PAGE));
  const [uploadData, setUploadDataState] = useState(selectedUploads.slice(0, UPLOADS_PER_PAGE));

  useEffect(() => {
    document.title = `${course.title} - ${I18n.t('uploads.label')}`;
    if (loadingUploads) {
      receiveUploads(course_id);
    }
  }, []);

  useEffect(() => {
    const newData = selectedUploads.slice(offset, offset + UPLOADS_PER_PAGE);
    if (currentPage === 0) {
      setUploadMetadata(newData);
    }
    setUploadDataState(newData);
    setPageCount(Math.ceil(selectedUploads.length / UPLOADS_PER_PAGE));
  }, [selectedUploads, offset]);

  const updateUploadData = (newOffset, selectedPage) => {
    const newData = selectedUploads.slice(newOffset, newOffset + UPLOADS_PER_PAGE);
    setUploadMetadata(newData);
    setOffset(newOffset);
    setCurrentPage(selectedPage);
    setUploadDataState(newData);
  };

  const handlePageClick = (page) => {
    const selectedPage = page.selected;
    const newOffset = selectedPage * UPLOADS_PER_PAGE;
    updateUploadData(newOffset, selectedPage);
  };

  const handleSortSelect = (e) => {
    sortUploads(e.target.value);
  };

  const handleSetView = (newView) => {
    setView(newView);
  };

  const handleSetUploadFilters = (filters) => {
    setOffset(0);
    setCurrentPage(0);
    setUploadFilters(filters);
  };

  const studentOptions = students.map((student) => {
    return { label: student.username, value: student.username };
  });

  let galleryClass = 'button border icon-gallery_view icon tooltip-trigger';
  let listClass = 'button border icon-list_view icon tooltip-trigger';
  let tileClass = 'button border icon-tile_view icon tooltip-trigger';

  if (view === GALLERY_VIEW) {
    galleryClass += ' dark';
  } else if (view === LIST_VIEW) {
    listClass += ' dark';
  } else if (view === TILE_VIEW) {
    tileClass += ' dark';
  }

  const paginationElement = pageCount > 1 && (
    <ReactPaginate
      previousLabel="← Previous"
      nextLabel="Next →"
      breakLabel={<span className="gap">...</span>}
      pageCount={pageCount}
      marginPagesDisplayed={2}
      pageRangeDisplayed={6}
      onPageChange={handlePageClick}
      forcePage={currentPage}
      containerClassName="pagination"
    />
  );

  return (
    <div id="uploads">
      <div className="section-header">
        <h3>{I18n.t('uploads.header')}</h3>
        <div className="view-buttons">
          <button
            type="button"
            id="gallery-view"
            className={galleryClass}
            onClick={() => handleSetView(GALLERY_VIEW)}
          >
            <p className="tooltip dark">{I18n.t('uploads.gallery_view')}</p>
          </button>
          <button
            type="button"
            id="list-view"
            className={listClass}
            onClick={() => handleSetView(LIST_VIEW)}
          >
            <p className="tooltip dark">{I18n.t('uploads.list_view')}</p>
          </button>
          <button
            type="button"
            id="tile-view"
            className={tileClass}
            onClick={() => handleSetView(TILE_VIEW)}
          >
            <p className="tooltip dark">{I18n.t('uploads.tile_view')}</p>
          </button>
        </div>
        <div className="sort-select">
          <select className="sorts" name="sorts" onChange={handleSortSelect}>
            <option value="uploaded_at">{I18n.t('uploads.uploaded_at')}</option>
            <option value="uploader">{I18n.t('uploads.uploader')}</option>
            <option value="usage_count">{I18n.t('uploads.usage_count')}</option>
          </select>
        </div>
      </div>

      <MultiSelectField
        options={studentOptions}
        label={I18n.t('uploads.select_label')}
        selected={selectedFilters}
        setSelectedFilters={handleSetUploadFilters}
      />

      {paginationElement}

      <UploadList
        uploads={uploadData}
        view={view}
        sortBy={sortUploads}
        loadingUploads={loadingUploads}
        totalUploadsCount={uploads.length}
      />

      {paginationElement}
    </div>
  );
};

UploadsHandler.propTypes = {
  course_id: PropTypes.string,
  course: PropTypes.object,
  uploads: PropTypes.array,
  selectedUploads: PropTypes.array,
  loadingUploads: PropTypes.bool,
  view: PropTypes.string,
  students: PropTypes.array,
  selectedFilters: PropTypes.array,
  receiveUploads: PropTypes.func,
  sortUploads: PropTypes.func,
  setView: PropTypes.func,
  setUploadFilters: PropTypes.func,
  setUploadMetadata: PropTypes.func
};

const mapStateToProps = state => ({
  uploads: state.uploads.uploads,
  loadingUploads: state.uploads.loading,
  view: state.uploads.view,
  students: getStudentUsers(state),
  selectedFilters: state.uploads.selectedFilters,
  selectedUploads: getFilteredUploads(state)
});

const mapDispatchToProps = {
  receiveUploads: receiveUploadsAction,
  sortUploads: sortUploadsAction,
  setView: setViewAction,
  setUploadFilters: setUploadFiltersAction,
  setUploadMetadata: setUploadMetadataAction
};

export default connect(mapStateToProps, mapDispatchToProps)(UploadsHandler);
