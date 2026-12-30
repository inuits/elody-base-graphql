import { gql } from 'graphql-modules';

export const baseSchema = gql`
  scalar JSON
  scalar ValidationRule
  # Generic
  enum RouteNames {
    Home
    SingleEntity
    EmbeddedViewer
    NotFound
    Unauthorized
    AccessDenied
    Jobs
  }

  enum Collection {
    entities
    jobs
  }

  enum FrontendEntitytyping {
    BaseEntity
  }

  enum Entitytyping {
    BaseEntity
    tenant
    user
    job
    shareLink
    history
  }

  enum Matchers {
    AnyMatcher
    NoneMatcher
    ExactMatcher
    ExactInputMatcher
    ExactAutoCompleteMatcher
    ContainsMatcher
    ContainsNotMatcher
    MinIncludedMatcher
    MaxIncludedMatcher
    InBetweenMatcher
    RegexMatcher
    GeoMatcher
  }

  enum ElodyServices {
    pwa
    apolloGraphql
  }

  enum MediaTypeEntities {
    asset
    mediafile
  }

  enum RepetitiveRelationTrigger {
    onCreate
    onSelect
    onFinalize
    always
  }

  enum VisibilityLevels {
    public
    not_public
    private
  }

  enum ErrorCodeType {
    read
    write
  }

  enum Unit {
    COORDINATES_DEFAULT
    DATE_DEFAULT
    DATETIME_DEFAULT
    DATETIME_DMY12
    DATETIME_DMY24
    DATETIME_MDY12
    DATETIME_MDY24
    HTML
    LIST_DEFAULT
    PERCENT
    SECONDS_DEFAULT
    VOLT
    BYTES
    PX
    IMAGE
    IIIF_IMAGE
  }

  enum Permission {
    cancreate
    canread
    canupdate
    candelete
  }
  enum Actions {
    ocr
    download
    noActions
  }

  enum InputFieldTypes {
    checkbox
    date
    number
    radio
    range
    text
    color
    dropdown
    textarea
    resizableTextarea
    dropdownMultiselectRelations
    dropdownMultiselectMetadata
    dropdownSingleselectRelations
    dropdownSingleselectMetadata
    fileUpload
    csvUpload
    xmlUpload
    baseEntityPickerField
    baseFileSystemImportField
    baseMagazineWithMetsImportField
    baseMagazineWithCsvImportField
    baseMediafilesWithOcrImportField
    inputFieldWithSubFields
  }

  enum BaseFieldType {
    baseCheckbox
    baseColorField
    baseTextField
    baseNumberField
    baseDateField
    baseDateTimeField
    baseTextareaField
    baseResizableTextareaField
    baseFileUploadField
    baseCsvUploadField
    baseEntityPickerField
    csvEntityTypeTypeField
    baseFileSystemImportField
    baseMagazineWithMetsImportField
    baseMagazineWithCsvImportField
    baseMediafilesWithOcrImportField
    baseXmlUploadField
    baseExcelUploadField
  }

  enum FileType {
    pdf
    alto
    xml
    txt
    csv
    png
    jpg
    jpeg
    svg
    mp3
    mp4
    tiff
    tif
    gif
    json
    xlsx
    jp2
    webp
  }

  enum TranscodeType {
    pdf
  }

  enum SkeletonComponentType {
    Title
    Subtitle
    UploadInfoLink
    UploadCsvTemplates
    DropzoneInfo
    Dropdown
    RelationDropdown
    Input
    Textarea
    Checkbox
    ButtonWithProgress
    DropzoneSmall
    DropzoneMedium
    DropzoneBig
    Button
    DisabledButton
    Progress
    EntityPicker
  }

  enum OcrType {
    pdf
    txt
    alto
    manualUpload
  }

  type Form {
    label(input: String): String!
    infoLabel(input: String): String
    modalStyle(input: ModalStyle!): ModalStyle!
    copyFromParent(input: CopyFromParentConfigInput!): CopyFromParentConfig!
    formTab: FormTab!
  }

  type FormTab {
    formFields: FormFields!
    formKey(input: String): String
    label(input: String): String
    relationType(input: String): String
    copyFromParent(input: CopyFromParentConfigInput!): CopyFromParentConfig!
  }

  enum ValidationRules {
    alpha
    alpha_dash
    alpha_num
    alpha_spaces
    customValue
    has_one_of_required_relations
    has_required_relation
    has_min_max_amount_of_relations
    required
    has_one_of_required_metadata
    max_date_today
    existing_date
    regex
    email
    url
    no_xss
    no_defaults
    numeric
  }

  enum ValidationFields {
    intialValues
    relationValues
    relations
    relationMetadata
    relationRootdata
    relatedEntityData
  }

  type FormFields {
    metaData: PanelMetaData!
    uploadContainer: UploadContainer
    action: FormAction
  }

  enum ActionType {
    submit
    submitWithUpload
    upload
    uploadWithMetadata
    uploadWithOcr
    download
    ocr
    endpoint
    uploadCsvForReordening
    updateMetadata
    submitWithExtraMetadata
    nextFormTab
    previousFormTab
    submitAllFormTabs
    bulkUpdateMetadata
  }

  enum ActionProgressIndicatorType {
    spinner
    progressSteps
  }

  enum ProgressStepStatus {
    complete
    incomplete
    loading
    empty
    failed
    paused
  }

  enum ProgressStepType {
    validate
    prepare
    upload
  }

  enum EntityPickerMode {
    save
    emit
  }

  enum ElodyViewers {
    iiif
    video
    audio
    pdf
    text
  }

  enum ContextMenuDirection {
    left
    right
  }

  enum SanitizeMode {
    link
    html
  }

  enum PageStatus {
    NotFound
    Unauthorized
    Forbidden
    Success
  }

  type ActionProgressStep {
    label(input: String!): String!
    stepType(input: ProgressStepType!): ProgressStepType!
    status: ProgressStepStatus!
  }

  type FileProgressStep {
    label: String!
    stepType: ProgressStepType!
    status: ProgressStepStatus!
  }

  type ActionProgress {
    type(input: ActionProgressIndicatorType!): ActionProgressIndicatorType!
    step: ActionProgressStep
  }

  type FileProgress {
    type: ActionProgressIndicatorType!
    steps: [FileProgressStep]
  }

  enum EndpointResponseActions {
    downloadResponse
    notification
  }

  input EndpointInformationInput {
    method: String
    endpointName: String
    variables: [String]
    responseAction: EndpointResponseActions
  }
  type EndpointInformation {
    method: String
    endpointName: String
    variables: [String]
    responseAction: EndpointResponseActions
  }

  type FormAction {
    label(input: String!): String!
    icon(input: DamsIcons): DamsIcons
    actionType(input: ActionType): ActionType
    actionQuery(input: String): String
    endpointInformation(input: EndpointInformationInput!): EndpointInformation!
    creationType(input: Entitytyping): Entitytyping!
    showsFormErrors(input: Boolean): Boolean
    actionProgressIndicator: ActionProgress
  }

  type VisibleIf {
    dependsOn: String!
    values: [String!]!
  }

  input VisibleIfInput {
    dependsOn: String!
    values: [String!]!
  }

  input RequiredRelationValidationInput {
    relationType: String!
    amount: Int!
    exact: Boolean
  }

  input MinMaxAmountOfRelationsValidationInput {
    relationType: String!
    min: Int!
    max: Int!
  }

  input RequiredOneOfRelationValidationInput {
    relationTypes: [String!]!
    amount: Int!
  }

  input RequiredOneOfMetadataValidationInput {
    includedMetadataFields: [String!]!
    amount: Int!
  }

  type Validation {
    value: [String!]!
    fastValidationMessage: String
    # An input mask in Maska syntax (# digit, @ letter, * letter or digit),
    # e.g. "####.###.###". It only shapes what is typed or pasted; the rules
    # still decide what is valid.
    mask: String
    # Extra Maska tokens, "X:[A-Za-z0-9.-]:multiple|Y:[0-9]:optional".
    maskTokens: String
  }

  input ValidationInput {
    value: [ValidationRule]
    customValue: String
    fastValidationMessage: String
    mask: String
    maskTokens: String
    has_required_relation: RequiredRelationValidationInput
    has_min_max_amount_of_relations: MinMaxAmountOfRelationsValidationInput
    has_one_of_required_relations: RequiredOneOfRelationValidationInput
    has_one_of_required_metadata: RequiredOneOfMetadataValidationInput
    regex: String
    rules: String
  }

  type SubField {
    label: String!
    key: String!
    inputField: InputField
    hidden: Boolean
    entitySourceKey: String
    isCandidateList: Boolean
  }

  type MetadataOnRelationFieldConfig {
    enabled: Boolean!
    key: String!
  }

  type VirtualKeyboardConfig {
    layouts: JSON
  }

  input VirtualKeyboardConfigInput {
    layouts: JSON
  }

  input EntityPickerSearchConfigInput {
    mode: EntityPickerSearchMode
    metadataKeys: [String]
    acceptedTypes: [String]
    staticFilters: [AdvancedFilterInput]
  }

  type EntityPickerSearchConfig {
    mode: EntityPickerSearchMode
    metadataKeys: [String]
    acceptedTypes: [String]
    staticFilters: JSON
  }

  type InputField {
    fieldName(input: String): String
    type: String!
    selectedOptions: [Entity]
    validation(input: ValidationInput): Validation
    options: [DropdownOption]
    subFields: [SubField]
    relationType: String
    fromRelationType: String
    canCreateEntityFromOption: Boolean
    deferEntityCreation: Boolean
    canOpenEntityInModal: Boolean
    metadataKeyToCreateEntityFromOption: String
    metadataToCreateEntityFromOption: JSON
    advancedFilterInputForRetrievingOptions: [AdvancedFilterInputType!]
    advancedFilterInputForRetrievingRelatedOptions: [AdvancedFilterInputType!]
    optionsOrderByKey: String
    optionLabelKeys: [String!]
    optionImages: OptionImages
    advancedFilterInputForRetrievingAllOptions: [AdvancedFilterInputType!]
    advancedFilterInputForSearchingOptions: AdvancedFilterInputType
    fileTypes: [FileType]
    maxFileSize: String
    maxAmountOfFiles: Int
    uploadMultiple: Boolean
    fileProgressSteps: FileProgress
    autoSelectable: Boolean
    autoAllSelectable: Boolean
    disabled: Boolean
    fieldKeyToSave(input: String): String
    isMetadataField(input: Boolean): Boolean
    relationFilter: AdvancedFilterInputType
    resolveOptionsFilterOnModalParent: Boolean
    dependsOn: String
    multiple: Boolean
    lineClamp: String
    entityType: String
    hasVirtualKeyboard: Boolean
    metadataOnRelationFieldConfig: MetadataOnRelationFieldConfig
    readOnlyValueAsPlainText: Boolean
    """
    Always save the value as a list, even from a single-select (the backend
    stores the key as an array, e.g. a user's role on an organization).
    """
    valueAsList: Boolean
    virtualKeyboardConfig(
      input: VirtualKeyboardConfigInput
    ): VirtualKeyboardConfig
    entityPickerSearchConfig(
      input: EntityPickerSearchConfigInput
    ): EntityPickerSearchConfig
    visibleIf(input: VisibleIfInput): VisibleIf
  }

  type MergePreview {
    inboundReferenceCount: Int!
  }

  enum MergeSurvivorStrategy {
    identifierIntegrity
  }

  enum MergeEvaluationStatus {
    valid
    invalid
    unknown
  }

  type MergeImmutableField {
    key: String!
    identityValue: String
  }

  type MergeEvaluation {
    id: String!
    strategy: MergeSurvivorStrategy!
    status: MergeEvaluationStatus!
    score: Int!
    details: JSON
    immutableFields: [MergeImmutableField!]!
  }

  type MergeSurvivorSuggestionConfig {
    strategy: MergeSurvivorStrategy!
    autoSelect: Boolean
    requireRecommendedSurvivor: Boolean
    hiddenVerdicts: [MergeEvaluationStatus!]
  }

  input MergeSurvivorSuggestionConfigInput {
    strategy: MergeSurvivorStrategy!
    autoSelect: Boolean
    requireRecommendedSurvivor: Boolean
    hiddenVerdicts: [MergeEvaluationStatus!]
  }

  enum TypeModals {
    BulkOperationsEdit
    BulkOperations
    BulkOperationsDeleteEntities
    BulkOperationsDeleteRelations
    Confirm
    Delete
    DynamicForm
    GuidedFlow
    Search
    SearchAi
    SaveSearch
    SaveSearchPicker
    EntityDetailModal
    IiifOperationsModal
    EntityEditModal
    CommentThread
    BulkOperationsMerge
    RelationPicker
  }

  enum ModalStyle {
    left
    right
    center
    centerWide
    rightWide
  }

  input MenuTypeLinkInputModal {
    typeModal: TypeModals!
    formQuery: String
    askForCloseConfirmation: Boolean
    neededPermission: Permission
  }

  input MenuTypeLinkInputRoute {
    destination: String!
  }

  input MenuTypeLinkInput {
    modal: MenuTypeLinkInputModal
    route: MenuTypeLinkInputRoute
  }

  type MenuTypeLinkModal {
    typeModal: TypeModals!
    formQuery: String
    askForCloseConfirmation: Boolean
    neededPermission: Permission
  }

  type MenuTypeLinkRoute {
    destination: String!
  }

  type MenuTypeLink {
    modal: MenuTypeLinkModal
    route: MenuTypeLinkRoute
  }

  # Menu Types
  type MenuItem {
    label: String!
    entityType: Entitytyping
    subMenu(name: String!): Menu
    icon: MenuIcons
    isLoggedIn: Boolean
    typeLink: MenuTypeLink
    requiresAuth: Boolean
    can: [String!]
    badge: MenuBadge
    showChildBadgeTotal: Boolean
  }

  enum MenuBadgeSource {
    count
    seenItems
  }

  input MenuBadgeInput {
    source: MenuBadgeSource!
    query: String!
    filterQuery: String
    entityType: String!
  }

  type MenuBadge {
    source: MenuBadgeSource!
    query: String!
    filterQuery: String
    entityType: String!
  }

  enum MenuIcons {
    Anpr
    ArchiveAlt
    Bell
    BookOpen
    BrightnessPlus
    Building
    Car
    Comments
    Channel
    CloudBookmark
    CloudDataConnection
    Cog
    Compass
    Create
    Database
    Download
    Draggabledots
    ExclamationTriangle
    FileInfoAlt
    Focus
    FocusTarget
    Font
    Globe
    GripHorizontalLine
    Hdd
    History
    Home
    Image
    InfoCircle
    Iot
    KeyholeSquare
    ListUl
    LocationArrowAlt
    LocationPoint
    MapMarker
    MapMarkerInfo
    MapPin
    Palette
    Police
    Process
    Processor
    Settings
    Swatchbook
    Update
    Upload
    UserSquare
    UsersAlt
    Folder
    FolderPlus
    ChannelAdd
    Label
    Desktop
  }

  type Menu {
    name: String!
    menuItem(
      label: String!
      entityType: Entitytyping
      icon: MenuIcons
      isLoggedIn: Boolean
      typeLink: MenuTypeLinkInput
      requiresAuth: Boolean
      can: [String!]
      badge: MenuBadgeInput
      showChildBadgeTotal: Boolean
    ): MenuItem
  }

  type MenuWrapper {
    menu: Menu!
  }

  # DropdownOption
  enum DamsIcons {
    NoIcon
    FocusTarget
    AngleDoubleLeft
    AngleDoubleRight
    AngleDown
    AngleLeft
    AngleRight
    AngleUp
    Apps
    ArchiveAlt
    ArrowCircleLeft
    ArrowCircleRight
    AudioThumbnail
    CompressAlt
    Ban
    BookOpen
    Check
    CheckCircle
    CheckSquare
    Circle
    Close
    Create
    Cross
    CrossCircle
    Desktop
    DocumentInfo
    Download
    DownloadAlt
    Edit
    EditAlt
    EllipsisH
    EllipsisV
    ExclamationTriangle
    Export
    ExpandAlt
    Eye
    FileAlt
    FileExport
    Filter
    Focus
    Hdd
    History
    Iiif
    Image
    ImagePlus
    InfoCircle
    KeyholeSquare
    Link
    ListUl
    ListOl
    LocationArrowAlt
    Map
    Message
    Minus
    Music
    NoImage
    Plus
    PlusCircle
    Process
    QuestionCircle
    Redo
    Save
    SearchGlass
    SearchMinus
    SearchPlus
    Settings
    SignOut
    Sort
    SortDown
    SortUp
    SquareFull
    Forward
    Backward
    Swatchbook
    Tag
    Text
    Trash
    Update
    Upload
    User
    UserCircle
    WindowGrid
    WindowMaximize
    Folder
    VideoSlash
    Keyboard
    Crop
    Cancel
    Table
    Th
    Sitemap
    Wrench
  }

  input BulkOperationInputModal {
    typeModal: TypeModals!
    formQueries: [String!]
    formRelationType: String
    askForCloseConfirmation: Boolean
    neededPermission: Permission
    skipItemsWithRelationDuringBulkDelete: [String]
    enableImageCrop: Boolean
    keyToSaveCropCoordinates: String
    pageToNavigateToAfterCreation: BulkNavigationPages
    customQueryEntityPickerList: String
    customQueryEntityPickerListFilters: String
    replaceExistingRelations: Boolean
    selectionLimit: Int
    survivorSuggestion: MergeSurvivorSuggestionConfigInput
  }

  type BulkOperationModal {
    typeModal: TypeModals!
    formQueries: [String!]
    formRelationType: String
    askForCloseConfirmation: Boolean
    neededPermission: Permission
    skipItemsWithRelationDuringBulkDelete: [String]
    enableImageCrop: Boolean
    keyToSaveCropCoordinates: String
    pageToNavigateToAfterCreation: BulkNavigationPages
    customQueryEntityPickerList: String
    customQueryEntityPickerListFilters: String
    replaceExistingRelations: Boolean
    selectionLimit: Int
    survivorSuggestion: MergeSurvivorSuggestionConfig
  }

  enum ActionContextEntitiesSelectionType {
    noneSelected
    someSelected
  }

  enum BulkNavigationPages {
    detailPage
  }

  enum ActionContextViewModeTypes {
    readMode
    editMode
  }

  type MatchMetadataValue {
    matchKey: String
    matchValue: String
  }

  input MatchMetadataValueInput {
    matchKey: String
    matchValue: String
  }

  type ActionContext {
    entitiesSelectionType: ActionContextEntitiesSelectionType
    activeViewMode: [ActionContextViewModeTypes]
    matchMetadataValue: [MatchMetadataValue]
    labelForTooltip: String
    requiresSameType: Boolean
    minSelectedItems: Int
    maxSelectedItems: Int
  }
  input ActionContextInput {
    entitiesSelectionType: ActionContextEntitiesSelectionType
    activeViewMode: [ActionContextViewModeTypes]
    matchMetadataValue: [MatchMetadataValueInput]
    labelForTooltip: String
    requiresSameType: Boolean
    minSelectedItems: Int
    maxSelectedItems: Int
  }

  scalar StringOrInt
  type OptionImages {
    entityType: String!
    filters: [AdvancedFilterInputType!]
    matchKey: String!
    imageKey: String!
  }

  type DropdownOption {
    icon: DamsIcons
    image: String
    label: String!
    secondaryLabel: String
    value: StringOrInt!
    availableInPages(input: [RouteMatchingInput]): [RouteMatching]
    active: Boolean
    required: Boolean
    actionContext(input: ActionContextInput): ActionContext
    bulkOperationModal(input: BulkOperationInputModal): BulkOperationModal
    subOptions: [DropdownOption]
    primary: Boolean
    primaryFallback: Boolean
    requiresAuth: Boolean
    can: [String!]
    allowCondition: [String]
    tone: ActionTone
    endpointInformation: EndpointInformation
  }

  type RouteMatching {
    routeName: RouteNames
    entityType: Entitytyping
  }
  input RouteMatchingInput {
    routeName: RouteNames
    entityType: Entitytyping
  }

  input DropdownOptionInput {
    icon: DamsIcons
    label: String!
    value: StringOrInt!
    availableInPages: [RouteMatchingInput]
    active: Boolean
    actionContext: ActionContextInput
    bulkOperationModal: BulkOperationInputModal
    subOptions: [DropdownOptionInput]
    primary: Boolean
    primaryFallback: Boolean
    requiresAuth: Boolean
    can: [String!]
    allowCondition: [String]
    tone: ActionTone
    endpointInformation: EndpointInformationInput
  }

  type DropzoneEntityToCreate {
    options(input: [DropdownOptionInput!]!): [DropdownOption!]!
  }

  enum BulkOperationTypes {
    openDropdown
    createEntity
    downloadMediafiles
    downloadMediafilesDirectly
    reorderEntities
    changeOrder
    exportCsv
    exportXlsx
    exportCsvOfMediafilesFromAsset
    edit
    startOcr
    addRelation
    deleteEntities
    deleteRelations
    bulkUpdateMetadata
    markAsSeen
    markAsUnseen
    mergeEntities
  }

  type BulkOperations {
    options(input: [DropdownOptionInput!]!): [DropdownOption!]!
  }

  enum BulkEditModes {
    add
    remove
    replace
  }

  type BulkEditResult {
    succeededIds: [String!]!
    failedIds: [String!]!
  }

  type BulkOperationCsvExportKeys {
    options: [DropdownOption!]!
  }

  input MetadataFieldInput {
    key: String!
    value: JSON
    lang: String
  }

  input MinMaxInput {
    min: Int
    max: Int
    isRelation: Boolean
  }

  input TextInput {
    value: String
  }

  input MultiSelectInput {
    value: [String]
    AndOrValue: Boolean
  }

  input SearchFilter {
    value: String
    isAsc: Boolean
    key: String
    order_by: String
  }

  enum SearchInputType {
    AdvancedInputType
    SimpleInputtype
  }

  enum AdvancedInputType {
    MinMaxInput
    TextInput
    SelectionInput
  }

  enum EntityPickerSearchMode {
    Search
    Filters
  }

  input MetadataInput {
    key: String!
    value: JSON
    lang: String
    type: String
    label: String
    immutable: Boolean
  }

  input relationInput {
    relationType: String!
    metadata: [MetadataFieldInput]
    linkedEntityId: String
    label: String
    value: String
  }

  input MetadataFormInput {
    Metadata: [MetadataFieldInput]
    relations: [relationInput]
  }

  input FilterInput {
    key: String!
    type: AdvancedInputType!
    minMaxInput: MinMaxInput
    textInput: TextInput
    multiSelectInput: MultiSelectInput
  }

  type User {
    id: String!
    email: String!
    family_name: String!
    given_name: String!
    name: String!
    preferred_username: String!
  }

  type userPermissions {
    payload: [String]
  }

  type PermissionRequestInfo {
    datasource: String!
    crud: String!
    uri: String!
    body: JSON!
  }

  enum RelationType {
    frames
    stories
  }

  type KeyAndValue {
    key: String!
    value: String!
  }

  type EntityHistoryVersion {
    versionId: String!
    documentVersion: Int
    timestamp: String
    editedBy: String
  }

  type Metadata {
    key: String!
    value: JSON!
    unit(input: Unit): Unit
    lang: String
    label: String!
    immutable: Boolean
  }

  type MetadataRelation {
    key: String!
    value: JSON!
    label: String!
    type: String
    metadataOnRelation: [KeyAndValue]
    linkedEntity: Entity
  }

  type PaginationLimitOptions {
    options(input: [DropdownOptionInput!]!): [DropdownOption!]!
  }

  enum SortingDirection {
    asc
    desc
  }

  type SortOptions {
    options(
      input: [DropdownOptionInput!]!
      excludeBaseSortOptions: Boolean
    ): [DropdownOption!]!
    isAsc(input: SortingDirection!): SortingDirection
  }

  type BulkOperationOptions {
    options(
      condition: String
      input: [DropdownOptionInput!]!
    ): [DropdownOption!]!
  }

  type DeleteQueryOptions {
    deleteEntityLabel(input: String!): String!
    customQueryDeleteRelations(input: String): String
    customQueryDeleteRelationsFilters(input: String): String
    customQueryEntityTypes(input: [Entitytyping]): [Entitytyping]
    deleteRelationsLabel(input: String): String
    customQueryBlockingRelations(input: String): String
    customQueryBlockingRelationsFilters(input: String): String
    customQueryBlockingEntityTypes(input: [Entitytyping]): [Entitytyping]
    blockingRelationsLabel(input: String): String
  }

  enum DeepRelationsFetchStrategy {
    useExistingBreadcrumbsInfo
    useMethodsAndFetch
  }
  input BreadCrumbRouteInput {
    relation: String
    key: [String]
    entityType: [Entitytyping]
    overviewPage: RouteNames
  }
  type BreadCrumbRoute {
    relation: String
    key: [String]
    entityType: [Entitytyping]
    overviewPage: RouteNames
  }
  type FetchDeepRelations {
    deepRelationsFetchStrategy(
      input: DeepRelationsFetchStrategy
    ): DeepRelationsFetchStrategy
    entityTypes(input: [Entitytyping]): [Entitytyping]
    routeConfig(input: [BreadCrumbRouteInput]): [BreadCrumbRoute]
    amountOfRecursions(input: Int): Int
  }

  type MetadataFieldOption {
    label: String
    value: String!
  }

  input MetadataFieldOptionInput {
    label: String
    value: String!
  }

  type MetadataField {
    label: String
    key: String!
    type: InputFieldTypes!
    order: Int
    active: Boolean
    options: [MetadataFieldOption]
    config_key: String
  }

  enum RelationFieldViewMode {
    small
    big
  }

  enum RelationDirection {
    fromEntity
    fromRelatedEntity
  }

  type RelationField {
    key: String!
    label: String
    relationType: String!
    metadata: [MetadataField]
    acceptedEntityTypes: [String]!
    disabled: Boolean
    viewMode: RelationFieldViewMode
  }

  union MetadataAndRelation = Metadata | MetadataRelation

  # EntityTypes
  input EntityInput {
    title: String
    id: String
    type: String
    metadata: [MetadataFieldInput]
    relations: [BaseRelationValuesInput]
    identifiers: [String]
  }

  type KeyValue {
    keyValue(key: String!): JSON!
  }

  enum KeyValueSource {
    root
    metadata
    repeatableMetadata
    technicalMetadata
    relations
    relationMetadata
    relationRootdata
    metadataOrRelation
    typePillLabel
    parentRoot
    parentMetadata
    parentRelations
  }

  enum KeyAsLabelOrigin {
    root
    metadata
  }

  input KeyAsLabelInput {
    origin: KeyAsLabelOrigin!
    key: String!
  }

  type IntialValues {
    id: String!
    keyValue(
      key: String
      source: KeyValueSource!
      uuid: String
      keyAsLabel: KeyAsLabelInput
      nestedMetadataKeys: [String]
      containsRelationPropertyKey: String
      containsRelationPropertyValue: String
      relationKey: String
      relationEntityType: String
      keyOnMetadata: String
      formatter: String
      technicalOrigin: String
      index: Int
      parentRelations: [ParentRelationsConfigInput]
      repeatableMetadataKey: String
      asArray: Boolean
      relationDirection: RelationDirection
      relatedEntityRelationKey: String
    ): JSON
    keyLabel(key: String!, source: KeyValueSource!): JSON
    relationMetadata(type: String!): IntialValues
    lockedProperties: [String!]!
    canUpdate: Boolean!
    canDelete: Boolean!
  }

  input ParentRelationsConfigInput {
    entityType: Entitytyping
    key: [String]
    relationType: String
  }
  input ViewModesWithConfigInput {
    viewMode: ViewModes
    config: [ConfigItemInput]
  }
  input GroupByConfigInput {
    key: String!
    filterKey: [String!]!
    distinctBy: String!
    groupOrderBy: String
    pageSize: Int
    groupsPageSize: Int
    emptyLabel: String
    label: String
    labelEntityTypes: [String!]
    labelMetadataKey: String
    translationKey: String
    primary: Boolean
    pinnedGroups: [GroupByPinnedGroupInput!]
  }
  input EntitiesPriorityInput {
    filterKey: [String!]!
    userRelationType: String!
  }
  input GroupByPinnedGroupInput {
    id: String!
    label: String!
    filterKey: [String!]!
    value: String!
  }
  input ConfigItemInput {
    key: String!
    value: JSON!
  }

  type ViewModesWithConfig {
    viewMode: ViewModes
    config: [ConfigItem]
  }
  type GroupByConfig {
    key: String!
    filterKey: [String!]!
    distinctBy: String!
    groupOrderBy: String!
    pageSize: Int
    groupsPageSize: Int
    emptyLabel: String
    label: String
    labelEntityTypes: [String!]
    labelMetadataKey: String
    translationKey: String
    primary: Boolean
    pinnedGroups: [GroupByPinnedGroup!]
  }
  type GroupByPinnedGroup {
    id: String!
    label: String!
    filterKey: [String!]!
    value: String!
  }
  type ConfigItem {
    key: String!
    value: JSON!
  }

  input GroupByDefaultsInput {
    groupOrderBy: String
    pageSize: Int
    groupsPageSize: Int
    emptyLabel: String
  }

  type GroupByOptions {
    options(
      input: [GroupByConfigInput!]!
      defaults: GroupByDefaultsInput
    ): [GroupByConfig!]!
  }

  type AllowedViewModes {
    viewModes(input: [ViewModesWithConfigInput]): [ViewModesWithConfig]
  }

  enum EditStatus {
    new
    changed
    deleted
    unchanged
  }

  input InheritFromInput {
    entityType: Entitytyping!
    relationKey: String!
    valueKey: String!
  }

  input BaseRelationValuesInput {
    key: String
    label: String
    type: String!
    value: String
    editStatus: EditStatus!
    teaserMetadata: [MetadataInput]
    metadata: [MetadataInput]
    sort: JSON
    is_primary_thumbnail: Boolean
    is_primary: Boolean
    is_ocr: Boolean
    operation: String
    lang: String
    roles: [String]
    inheritFrom: InheritFromInput
  }

  input MetadataValuesInput {
    key: String!
    value: JSON
    lang: String
  }

  input EntityFormInput {
    metadata: [MetadataValuesInput!]!
    relations: [BaseRelationValuesInput!]!
    updateOnlyRelations: Boolean
  }

  enum MediaFileElementTypes {
    map
    media
  }

  enum Orientations {
    top
    right
    bottom
    left
  }

  type ExpandButtonOptions {
    shown(input: Boolean!): Boolean!
    orientation(input: Orientations): Orientations
  }

  enum ColumnSizes {
    ten
    twenty
    thirty
    forty
    fifty
    sixty
    seventy
    eighty
    ninety
    hundred
  }

  enum BaseLibraryModes {
    normalBaseLibrary
    basicBaseLibraryWithBorder
    basicBaseLibrary
    previewBaseLibrary
  }

  enum RelationActions {
    addRelation
    removeRelation
  }

  enum ActionOnClick {
    none
    navigate
    openPreview
    openInModal
  }

  enum EntitySubelement {
    intialValues
    relationValues
  }

  type EntityListElement {
    isCollapsed(input: Boolean!): Boolean!
    label(input: String): String
    enableAdvancedFilters(input: Boolean): Boolean
    type(input: MediaFileElementTypes): String
    entityTypes(input: [Entitytyping]): [Entitytyping]
    entityList(metaKey: String): [Entity]
    relationType(input: String): String
    viewMode(input: EntityListViewMode): EntityListViewMode
    actionOnClick(input: ActionOnClick): ActionOnClick
    hideInHistory(input: Boolean): Boolean
    customQuery(input: String): String
    customQueryRelationType(input: String): String
    customQueryFilters(input: String): String
    filtersNeedContext(input: [EntitySubelement]): [EntitySubelement]
    customQueryEntityPickerList(input: String): String
    customQueryEntityPickerListFilters(input: String): String
    searchInputType(input: String): String
    baseLibraryMode(input: BaseLibraryModes): BaseLibraryModes
    disableLibraryBar(input: Boolean): Boolean
    entityListElement: EntityListElement
    customBulkOperations(input: String): String
    fetchDeepRelations: FetchDeepRelations
    can(input: [String!]): [String!]
    cropMediafileCoordinatesKey(input: String): String
    openPreviewByDefault(input: Boolean): Boolean
    actionsOnResult: ActionsOnResult
    displayCondition: DisplayCondition
    addEntitiesToForms(input: Boolean): Boolean
    localSortKey(input: String): String
    customPaginationLimitOptions(input: String): String
    showCountWhenCollapsed(input: Boolean): Boolean
  }

  type DisplayCondition {
    key(input: String!): String!
    value(input: String): String
  }

  enum ActionsOnResultTypes {
    NoResult
  }

  type ActionsOnResult {
    type(input: ActionsOnResultTypes!): ActionsOnResultTypes!
    options(input: [DropdownOptionInput!]!): [DropdownOption!]!
  }

  enum EntityListViewMode {
    Dropdown
    Library
  }

  type MediaFileElement {
    isCollapsed(input: Boolean!): Boolean!
    label(input: String): String!
    type(input: MediaFileElementTypes): String!
    metaData: PanelMetaData!
  }

  enum MapTypes {
    heatMap
    wktMap
    pointsMap
  }

  enum MapViews {
    satellite
    standard
  }

  enum MapModes {
    heatMode
    default
    points
  }

  type MapMetadata {
    value(
      key: String!
      source: KeyValueSource!
      defaultValue: JSON
      relationKey: String
    ): JSON!
  }

  input GeoJsonFeatureInput {
    key: String!
    source: KeyValueSource!
    defaultValue: JSON
    minimalValue: JSON
    relationKey: String
  }

  type GeoJsonFeature {
    value(
      id: GeoJsonFeatureInput!
      coordinates: GeoJsonFeatureInput!
      weight: GeoJsonFeatureInput!
    ): JSON
  }

  type MapFeatureMetadata {
    metaData: PanelMetaData!
  }

  type MapElement {
    isCollapsed(input: Boolean!): Boolean!
    label(input: String): String!
    type(input: MapTypes): String!
    center(input: String): String!
    metaData: PanelMetaData!
    mapMetadata: MapMetadata
    geoJsonFeature: GeoJsonFeature
    config(input: [ConfigItemInput]): [ConfigItem]
    mapFeatureMetadata: MapFeatureMetadata
  }

  input HierarchyRelationListInput {
    key: String!
    entityType: Entitytyping!
  }

  type HierarchyRelationList {
    key: String!
    entityType: Entitytyping!
  }

  type HierarchyListElement {
    isCollapsed(input: Boolean!): Boolean!
    label(input: String): String!
    hierarchyRelationList(
      input: [HierarchyRelationListInput]
    ): [HierarchyRelationList]!
    entityTypeAsCenterPoint(input: Entitytyping): Entitytyping
    centerCoordinatesKey(input: String!): String!
    customQuery(input: String): String!
    can(input: [String]): [String]
  }

  type SingleMediaFileElement {
    isCollapsed(input: Boolean!): Boolean!
    label(input: String): String!
    type(input: MediaFileElementTypes): String!
    metaData: PanelMetaData!
  }

  enum GraphType {
    bar
    bubble
    doughnut
    line
    pie
    polarArea
    radar
    scatter
  }

  enum TimeUnit {
    month
    hour
    dayOfYear
    dayOfWeek
  }

  input GraphDatasetFilterInput {
    key: String
    values: [String!]
  }

  input GraphDatasetInput {
    labels: [String!]!
    filter: GraphDatasetFilterInput
  }

  type GraphDatasetFilter {
    key: String
    values: [String!]
  }

  type GraphDataset {
    labels: [String!]!
    filter: GraphDatasetFilter
  }

  type GraphElement {
    label(input: String): String!
    isCollapsed(input: Boolean!): Boolean!
    type(input: GraphType!): GraphType!
    datasource(input: String!): String!
    dataset(input: GraphDatasetInput!): GraphDataset!
    timeUnit(input: TimeUnit!): TimeUnit!
    datapoints(input: Int!): Int!
    convert_to(input: String!): String
  }

  input GraphElementInput {
    datasource: String!
    dataset: GraphDatasetInput!
    timeUnit: TimeUnit!
    datapoints: Int!
    convert_to: String
  }

  enum PanelType {
    bulkData
    metadata
    relation
    mediainfo
    map
  }

  enum UploadFlow {
    updateMetadata
    csvOnly
    excel
    mediafilesOnly
    mediafilesWithRequiredCsv
    mediafilesWithOptionalCsv
    uploadCsvForReordening
    mediafilesWithOcr
    optionalMediafiles
    xmlMarc
  }

  enum UploadFieldSize {
    small
    normal
    big
  }

  enum UploadFieldType {
    batch
    single
    reorderEntities
    editMetadataWithCsv
  }

  enum WysiwygExtensions {
    color
    listItem
    textStyle
    starterKit
    bold
    italic
    paragraph
    doc
    text
    hardBreak
    elodyTaggingExtension
  }

  type PanelInfo {
    label(input: String!): String!
    value(input: String!): String!
    inputField(type: BaseFieldType!): InputField!
  }

  type UploadContainer {
    uploadFlow(input: UploadFlow!): UploadFlow!
    uploadMetadata: PanelMetaData
    uploadField: UploadField!
  }

  type UploadField {
    label(input: String!): String!
    uploadFieldSize(input: UploadFieldSize): UploadFieldSize!
    uploadFieldType(input: UploadFieldType!): UploadFieldType!
    inputField(type: BaseFieldType!): InputField!
    dryRunUpload(input: Boolean): Boolean
    addTypeToEndpoint(input: Boolean): Boolean
    extractTypeFromKey(input: String): String
    templateCsvs(input: [String!]!): [String]
    infoLabelUrl(input: String): String
    extraMediafileType(input: String): String
  }

  type HiddenField {
    hidden: Boolean
    searchValueForFilter: String
    inherited: Boolean
    entityType: Entitytyping
    relationToExtractKey: String
    keyToExtractValue: String
    value: String
  }

  input HiddenFieldInput {
    hidden: Boolean
    searchValueForFilter: String
    inherited: Boolean
    entityType: Entitytyping
    relationToExtractKey: String
    keyToExtractValue: String
    value: String
  }

  enum PanelMetadataValueTooltipTypes {
    plane
    preview
  }

  type PanelMetadataValueTooltip {
    type: PanelMetadataValueTooltipTypes!
    value: String
  }

  input PanelMetadataValueTooltipInput {
    type: PanelMetadataValueTooltipTypes!
  }

  type RepetitionConfig {
    repetitionKey: String
  }

  type InfoPanel {
    title: String
    content: String
  }

  type PanelMetaData {
    label(input: String): String
    key(input: String): String!
    hiddenField(input: HiddenFieldInput!): HiddenField
    unit(input: Unit!): Unit!
    defaultValue(input: String): String
    disabled(input: Boolean): Boolean
    linkText(input: String!): String
    inputField(type: BaseFieldType!): InputField!
    nonEditableField(input: Boolean): Boolean
    showOnlyInEditMode(input: Boolean): Boolean
    tooltip(input: String!): String!
    infoPanel(title: String, content: String): InfoPanel
    valueTooltip(
      input: PanelMetadataValueTooltipInput
    ): PanelMetadataValueTooltip
    lineClamp(input: String): String!
    colSpan(input: String): String!
    copyToClipboard(input: Boolean): Boolean
    masked(input: Boolean): Boolean
    revealQuery(input: String): String
    editFormQuery(input: String): String
    isMultilingual(input: Boolean): Boolean
    customValue(input: String): String
    permitted(input: [String!]): Boolean
    readOnly(input: [String!]): Boolean
    valueTranslationKey(input: String): String
    onlyForEntityTypes(input: [Entitytyping!]): [Entitytyping!]
    highlightIfPrimaryMediafile(input: Boolean): Boolean
    highlightIfPrimaryThumbnail(input: Boolean): Boolean
    repetitionConfig(repetitionKey: String): RepetitionConfig
    copyValueFromParent(
      input: CopyValueFromParentIntialValuesInput!
    ): CopyValueFromParentIntialValues!
    lockedTooltip(input: String): String
    displayCondition: DisplayCondition
  }

  type CopyValueFromParentIntialValues {
    label: String
    key: String!
    autoCopy: Boolean
    fromRelationType: String
  }

  input CopyValueFromParentIntialValuesInput {
    label: String
    key: String!
    autoCopy: Boolean
    fromRelationType: String
  }

  type CopyFromParentConfig {
    autoCopy: Boolean
    showCopyButtons: Boolean
    copyAllLabel: String
    labelPrefix: String
    fromRelationType: String
    keys: [String!]
    excludeKeys: [String!]
    keyMap: [CopyFromParentKeyMap!]
  }

  type CopyFromParentKeyMap {
    key: String!
    fromKey: String!
    fromRelationType: String
    fromStep: String
  }

  input CopyFromParentConfigInput {
    autoCopy: Boolean
    showCopyButtons: Boolean
    copyAllLabel: String
    labelPrefix: String
    fromRelationType: String
    keys: [String!]
    excludeKeys: [String!]
    keyMap: [CopyFromParentKeyMapInput!]
  }

  input CopyFromParentKeyMapInput {
    key: String!
    fromKey: String!
    fromRelationType: String
    fromStep: String
  }

  type PanelRelationMetaData {
    readOnly(input: [String!]): Boolean
    label(input: String!): String!
    key(input: String!): String!
    unit(input: Unit!): Unit!
    linkText(input: String!): String
    inputField(type: BaseFieldType!): InputField!
    showOnlyInEditMode(input: Boolean): Boolean
    colSpan(input: String): String!
    infoPanel(title: String, content: String): InfoPanel
  }

  type PanelRelationRootData {
    label(input: String!): String!
    key(input: String!): String!
    unit(input: Unit!): Unit!
    linkText(input: String!): String
    inputField(type: BaseFieldType!): InputField!
    showOnlyInEditMode(input: Boolean): Boolean
    colSpan(input: String): String!
    infoPanel(title: String, content: String): InfoPanel
  }

  type PanelThumbnail {
    key(input: String!): String
    customUrl(input: String!): String
    filename(input: String, fromMediafile: Boolean): String
    width(input: Int!): Int
    height(input: Int!): Int
    nativeSize(input: Boolean): Boolean
  }

  type PanelLink {
    label(input: String!): String!
    key(input: String!): String!
    linkText(input: String!): String
    linkIcon(input: DamsIcons!): DamsIcons
  }

  type PanelRelation {
    value: String
    label: String
  }

  input EditMetadataButtonInput {
    hasButton: Boolean!
    readmodeLabel: String
    editmodeLabel: String
    hideIfMetadataNotPresent: String
  }
  type EditMetadataButton {
    hasButton: Boolean!
    readmodeLabel: String
    editmodeLabel: String
    hideIfMetadataNotPresent: String
  }

  type PanelStatus {
    statusMetadataKey: String!
    statusInputField: InputField!
  }

  input PanelStatusInput {
    statusMetadataKey: String!
    statusInputFieldType: BaseFieldType!
  }

  type PanelLibraryData {
    queryName: String!
    dataKey: String!
    label: String
  }

  input PanelLibraryDataInput {
    queryName: String!
    dataKey: String!
    label: String
  }

  type PanelHeaderContent {
    label: String!
    panelStatus: PanelStatus
    libraryData: PanelLibraryData
  }

  input PanelHeaderContentInput {
    label: String!
    panelStatus: PanelStatusInput
    libraryData: PanelLibraryDataInput
  }

  type WindowElementStatus {
    label: String
    statusMetadataKey: String!
    statusInputField: InputField!
  }

  input WindowElementStatusInput {
    label: String
    statusMetadataKey: String!
    statusInputFieldType: BaseFieldType!
  }

  type WindowElementPanel {
    panelHeaderContent(
      panelHeaderContentInput: PanelHeaderContentInput
    ): PanelHeaderContent
    panelType(input: PanelType!): PanelType!
      @deprecated(reason: "The PWA derives panel behaviour from the panel contents")
    can(input: String): String
    isEditable(input: Boolean!): Boolean!
    isCollapsed(input: Boolean!): Boolean!
    canBeMultipleColumns(input: Boolean!): Boolean!
    bulkData(bulkDataSource: String!): JSON
    info: PanelInfo!
    metaData: PanelMetaData!
    relation: [PanelRelation]
    entityListElement: EntityListElement
    wysiwygElement: WysiwygElement
    repetitionConfig(repetitionKey: String): RepetitionConfig
    displayCondition: DisplayCondition
  }

  type WindowElementBulkDataPanel {
    label(input: String!): String!
    intialValueKey(input: String!): String!
  }

  enum WindowElementLayout {
    Vertical
    HorizontalGrid
  }

  type WindowElement {
    label(input: String): String!
    hideInHistory(input: Boolean): Boolean
    panels: WindowElementPanel
    layout(input: WindowElementLayout): WindowElementLayout
    expandButtonOptions: ExpandButtonOptions
    editMetadataButton(input: EditMetadataButtonInput!): EditMetadataButton
    contextMenuActions: ContextMenuActions
    lineClamp(input: String): String!
    windowElementStatus(
      windowElementStatusInput: WindowElementStatusInput
    ): WindowElementStatus
  }

  type ActionElement {
    label(input: String): String!
    actions(input: [Actions]): [Actions]
  }

  type ManifestViewerElement {
    label(input: String): String!
    isCollapsed(input: Boolean!): Boolean!
    manifestUrl(metadataKey: String!): String!
    manifestVersion(metadataKey: String!): Int!
  }

  type MarkdownViewerElement {
    label(input: String): String!
    isCollapsed(input: Boolean!): Boolean!
    markdownContent(metadataKey: String!): String!
  }

  type EntityViewerElement {
    label(input: String): String!
    entityId(relationType: String, metadataKey: String): String!
  }

  input TagConfigurationByEntityInput {
    configurationEntityType: Entitytyping!
    configurationEntityRelationType: String!
    tagMetadataKey: String!
    colorMetadataKey: String!
    metadataKeysToSetAsAttribute: [String]
    secondaryAttributeToDetermineTagConfig: String # This is needed when entities can have the same tag
  }

  type TagConfigurationByEntity {
    configurationEntityType: Entitytyping!
    configurationEntityRelationType: String!
    tagMetadataKey: String!
    colorMetadataKey: String!
    metadataKeysToSetAsAttribute: [String]
    secondaryAttributeToDetermineTagConfig: String # This is needed when entities can have the same tag
  }

  input CharacterReplacementSettingsInput {
    replacementCharactersRegex: String!
    characterToReplaceWith: String!
  }

  type CharacterReplacementSettings {
    replacementCharactersRegex: String!
    characterToReplaceWith: String!
  }

  input InlineTriggerInput {
    character: String!
    minCharacters: Int
  }

  type InlineTrigger {
    character: String!
    minCharacters: Int
  }

  input TaggableEntityConfigurationInput {
    taggableEntityType: Entitytyping!
    relationType: String!
    metadataFilterForTagContent: String # Unused by a BaseEntity configuration, which searches and labels via the client's simple-search setup
    replaceCharacterFromTagSettings: [CharacterReplacementSettingsInput]
    metadataKeysToSetAsAttribute: [String]
    tag: String
    tagConfigurationByEntity: TagConfigurationByEntityInput
    inlineTrigger: InlineTriggerInput
    guidedFlowQuery: String
    guidedFlowButtonLabel: String
  }

  type TaggableEntityConfiguration {
    taggableEntityType: Entitytyping!
    relationType: String!
    metadataFilterForTagContent: String # Unused by a BaseEntity configuration, which searches and labels via the client's simple-search setup
    replaceCharacterFromTagSettings: [CharacterReplacementSettings]
    metadataKeysToSetAsAttribute: [String]
    tag: String
    tagConfigurationByEntity: TagConfigurationByEntity
    inlineTrigger: InlineTrigger
    guidedFlowQuery: String
    guidedFlowButtonLabel: String
  }

  type TaggingExtensionConfiguration {
    customQuery(input: String!): String!
    taggableEntityConfiguration(
      configuration: [TaggableEntityConfigurationInput!]!
    ): [TaggableEntityConfiguration!]!
  }

  input RelationLookupInput {
    relationType: String!
    metadataKey: String!
  }

  type TransliterationConfigItem {
    label: String!
    mapping: JSON
    insertSpaces: Boolean
  }

  type WysiwygTransliterationConfig {
    transliterationConfigItem(
      label: String!
      mappingKey: String!
      insertSpaces: Boolean
    ): TransliterationConfigItem
    enabledByProperty(input: String): String
  }

  type WysiwygElementConfiguration {
    customEditorStyles(input: String): String
    showLineNumbers(input: Boolean): Boolean
    virtualKeyboardLayouts(input: [String!]): JSON
    transliterationConfig: WysiwygTransliterationConfig
  }

  type WysiwygElement {
    label(input: String!): String!
    metadataKey(input: String!): String!
    extensions(input: [WysiwygExtensions]!): [WysiwygExtensions]!
    isMultilingual(input: Boolean): Boolean
    taggingConfiguration: TaggingExtensionConfiguration
    wysiwygElementConfiguration: WysiwygElementConfiguration
    infoPanel(title: String, content: String): InfoPanel
    lockedTooltip(input: String): String
    copyToClipboard(input: Boolean): Boolean
  }

  type ColumnList {
    column: Column!
  }

  type CommentsElement {
    label(input: String!): String!
    composer: WysiwygElement!
    parentEntityFilterKey(input: String!): String!
    readOnly: Boolean
    createFields: CommentCreateFields
  }

  type CommentCreateFields {
    metaData: PanelMetaData!
  }

  type EntityViewElements {
    entityViewerElement: EntityViewerElement
    markdownViewerElement: MarkdownViewerElement
    manifestViewerElement: ManifestViewerElement
    entityListElement: EntityListElement
    mediaFileElement: MediaFileElement
    singleMediaFileElement: SingleMediaFileElement
    graphElement: GraphElement
    windowElement: WindowElement
    actionElement: ActionElement
    wysiwygElement: WysiwygElement
    mapElement: MapElement
    hierarchyListElement: HierarchyListElement
    commentsElement: CommentsElement
  }

  type Column {
    size(size: ColumnSizes): ColumnSizes!
    elements: EntityViewElements!
  }

  input teaserMetadataOptions {
    key: String
    unit: Unit
  }

  enum ContextMenuGeneralActionEnum {
    SetPrimaryMediafile
    SetPrimaryThumbnail
  }

  enum ContextMenuElodyActionEnum {
    DownloadQueryResult
    DeleteRelation
    DeleteEntity
    Share
    EndpointCall
    UpdateMetadata
    CreateEntityFromExternalSource
    ReplaceRelation
  }

  enum ContextMenuFormFlow {
    Removal
    Update
  }

  # How an action reads in a menu: Danger renders in danger ink, sorted last.
  enum ActionTone {
    Default
    Danger
  }

  type ContextMenuGeneralAction {
    label(input: String): String!
    action(input: ContextMenuGeneralActionEnum): ContextMenuGeneralActionEnum!
    icon(input: String): String!
    can(input: [String]): [String]
    tone(input: ActionTone): ActionTone!
  }

  type ContextMenuElodyAction {
    label(input: String): String!
    action(input: ContextMenuElodyActionEnum): ContextMenuElodyActionEnum!
    formQuery(input: String): String
    formFlow(input: ContextMenuFormFlow): ContextMenuFormFlow!
    formTitle(input: String): String
    icon(input: String): String!
    can(input: [String]): [String]
    hidden(input: [String]): Boolean!
    showAsButton(input: Boolean): Boolean
    tone(input: ActionTone): ActionTone!
  }

  type ContextMenuLinkAction {
    label(input: String): String!
    icon(input: String): String!
    can(input: [String]): [String]
    tone(input: ActionTone): ActionTone!
  }

  type ContextMenuCustomAction {
    label(input: String): String!
    icon(input: String): String!
    action(input: ContextMenuElodyActionEnum): ContextMenuElodyActionEnum!
    can(input: [String]): [String]
    endpointUrl(input: String): String
    endpointMethod(input: String): String
    tone(input: ActionTone): ActionTone!
  }

  type ContextMenuQueryAction {
    label(input: String): String!
    icon(input: String): String!
    query(input: String): String!
    refreshAfterAction(input: Boolean): Boolean!
    navigateToCreatedEntity(input: Boolean): Boolean
    can(input: [String]): [String]
    tone(input: ActionTone): ActionTone!
  }

  type ContextMenuActions {
    doLinkAction: ContextMenuLinkAction
    doGeneralAction: ContextMenuGeneralAction
    doElodyAction: ContextMenuElodyAction
    doCustomAction: ContextMenuCustomAction
    doQueryAction: ContextMenuQueryAction
  }

  enum ActionButtonResult {
    None
    RefetchParent
    DownloadFile
  }

  type ActionButton {
    label(input: String): String!
    icon(input: String): String!
    can(input: [String]): [String]
    query(input: String): String
    variables(input: JSON): JSON
    hideIf(input: [String]): [String]
    onResult(input: ActionButtonResult): ActionButtonResult!
  }

  type Buttons {
    contextMenu: ContextMenuActions
    button: ActionButton
  }

  type teaserMetadata {
    metaData: PanelMetaData
    relationMetaData: PanelRelationMetaData
    relationRootData: PanelRelationRootData
    thumbnail: PanelThumbnail
    link: PanelLink
    forceShowContextMenuActions(input: Boolean): Boolean
    buttons: Buttons
  }

  interface Entity {
    id: String!
    uuid: String!
    type: String!
    teaserMetadata: teaserMetadata
    intialValues: IntialValues!
    allowedViewModes: AllowedViewModes
    relationValues: JSON
    entityView: ColumnList!
    advancedFilters: AdvancedFilters
    sortOptions: SortOptions
    bulkOperationOptions: BulkOperationOptions
    previewComponent: PreviewComponent
  }

  type BaseEntity implements Entity {
    id: String!
    uuid: String!
    type: String!
    teaserMetadata: teaserMetadata
    intialValues: IntialValues!
    allowedViewModes: AllowedViewModes
    relationValues: JSON
    entityView: ColumnList!
    advancedFilters: AdvancedFilters
    sortOptions: SortOptions
    bulkOperationOptions: BulkOperationOptions
    previewComponent: PreviewComponent
    deleteQueryOptions: DeleteQueryOptions
    mapElement: MapElement
  }

  type Tenant implements Entity {
    id: String!
    uuid: String!
    type: String!
    teaserMetadata: teaserMetadata
    intialValues: IntialValues!
    allowedViewModes: AllowedViewModes
    relationValues: JSON
    entityView: ColumnList!
    advancedFilters: AdvancedFilters
    sortOptions: SortOptions
    bulkOperationOptions: BulkOperationOptions
    previewComponent: PreviewComponent
    deleteQueryOptions: DeleteQueryOptions
    mapElement: MapElement
  }

  type User implements Entity {
    id: String!
    uuid: String!
    type: String!
    teaserMetadata: teaserMetadata
    intialValues: IntialValues!
    allowedViewModes: AllowedViewModes
    relationValues: JSON
    entityView: ColumnList!
    advancedFilters: AdvancedFilters
    sortOptions: SortOptions
    bulkOperationOptions: BulkOperationOptions
    previewComponent: PreviewComponent
    deleteQueryOptions: DeleteQueryOptions
    mapElement: MapElement
  }

  type Job implements Entity {
    id: String!
    uuid: String!
    type: String!
    teaserMetadata: teaserMetadata
    intialValues: IntialValues!
    allowedViewModes: AllowedViewModes
    relationValues: JSON
    entityView: ColumnList!
    advancedFilters: AdvancedFilters
    sortOptions: SortOptions
    bulkOperationOptions: BulkOperationOptions
    previewComponent: PreviewComponent
    deleteQueryOptions: DeleteQueryOptions
    mapElement: MapElement
  }

  type ShareLink implements Entity {
    id: String!
    uuid: String!
    type: String!
    teaserMetadata: teaserMetadata
    intialValues: IntialValues!
    allowedViewModes: AllowedViewModes
    relationValues: JSON
    entityView: ColumnList!
    advancedFilters: AdvancedFilters
    sortOptions: SortOptions
    bulkOperationOptions: BulkOperationOptions
    previewComponent: PreviewComponent
    deleteQueryOptions: DeleteQueryOptions
    mapElement: MapElement
  }

  type HistoryVersion implements Entity {
    id: String!
    uuid: String!
    type: String!
    teaserMetadata: teaserMetadata
    intialValues: IntialValues!
    allowedViewModes: AllowedViewModes
    relationValues: JSON
    entityView: ColumnList!
    advancedFilters: AdvancedFilters
    sortOptions: SortOptions
    bulkOperationOptions: BulkOperationOptions
    previewComponent: PreviewComponent
    deleteQueryOptions: DeleteQueryOptions
    mapElement: MapElement
  }

  type HistoryVersionResults {
    results: [HistoryVersion!]!
    count: Int!
    limit: Int
  }

  type ResultLabel {
    id: String!
    label: String!
  }

  type EntitiesResults {
    results: [Entity]
    facets: JSON
    sortKeys(sortItems: [String]): [String]
    count: Int
    limit: Int
    resultLabels: [ResultLabel!]
  }

  input DeleteEntitiesInput {
    deleteMediafiles: Boolean
  }

  enum PreviewTypes {
    ColumnList
    MediaViewer
    Map
    History
  }

  enum ListItemCoverageTypes {
    OneListItem
    AllListItems
  }

  type PreviewComponent {
    type(input: PreviewTypes!): PreviewTypes!
    listItemsCoverage(input: ListItemCoverageTypes!): ListItemCoverageTypes!
    title(input: String): String
    previewQuery(input: String): String
    openByDefault(input: Boolean): Boolean
    metadataPreviewQuery(input: String): String
    showCurrentPreviewFlow(input: Boolean): Boolean
    previewConfiguration: PreviewConfiguration
    changesPreview: ChangesPreview
  }

  type ChangesPreview {
    query(input: String!): String!
    relationType(input: String!): String!
    entityType(input: Entitytyping!): Entitytyping!
    changedKeysKey(input: String!): String!
  }

  type PreviewConfiguration {
    keepLastActiveItemHighlighted(input: Boolean): Boolean
  }

  type PermissionResult {
    permission: String!
    hasPermission: Boolean!
  }

  enum AdvancedFilterTypes {
    text
    date
    number
    selection
    boolean
    type
    geo
  }

  enum AdvancedFilterMatchersType {
    text
    date
    number
    selection
    selectionForMetadata
    selectionForRelation
    boolean
    type
    geo
  }

  enum AutocompleteSelectionOptions {
    auto
    checkboxlist
    autocomplete
  }

  enum Operator {
    or
    and
  }

  input AdvancedFilterInput {
    lookup: LookupInput
    type: AdvancedFilterTypes!
    selectionOption: AutocompleteSelectionOptions
    parent_key: String
    key: JSON
    relation_keys: JSON
    lookup_types: [String]
    value: JSON!
    metadata_key_as_label: String
    distinct_by: String
    item_types: [String]
    match_exact: Boolean
    match_not: Boolean
    provide_value_options_for_key: Boolean
    inner_exact_matches: JSON
    operator: Operator
    aggregation: String
    returnIdAtIndex: Int
    bucket: String
    facets: [FacetInputInput!]
    defaultValueMapping: [ValueMappingInput]
    resolveDefaultValueToOptionIds: Boolean
    preferredOptionIds: String
  }

  input ValueMappingInput {
    value: JSON
    mapping: JSON
  }

  type ValueMapping {
    value: JSON
    mapping: JSON
  }

  input LookupInput {
    from: String!
    local_field: String!
    foreign_field: String!
    as: String!
    resolve_to_source_ids: Boolean
  }

  input ContainsLookupInput {
    key: JSON!
    lookup: LookupInput!
    lookupTypes: [String!]!
    distinctBy: String
  }

  type ContainsLookupType {
    key: JSON!
    lookup: LookupInputType!
    lookupTypes: [String!]!
    distinctBy: String
  }

  type FilterOptionsMappingType {
    label: String
    value: String
    translationKey: String
  }

  input FilterOptionsMappingInput {
    label: String
    value: String
    translationKey: String
  }

  type MatcherLabelType {
    matcher: Matchers!
    label: String!
  }

  input MatcherLabelInput {
    matcher: Matchers!
    label: String!
  }

  type AdvancedFilterLimitConfigType {
    optionsLimit: Int
    facetsLimit: Int
  }

  input AdvancedFilterLimitConfigInput {
    optionsLimit: Int
    facetsLimit: Int
  }

  type AdvancedFilter {
    lookup: LookupInputType
    type: AdvancedFilterTypes!
    selectionOption: AutocompleteSelectionOptions
    parentKey: String
    key: JSON
    relationKeys: JSON
    itemTypes: [String]
    label: String
    isDisplayedByDefault: Boolean!
    showTimeForDateFilter: Boolean
    options: [DropdownOption!]!
    advancedFilterInputForRetrievingOptions: [AdvancedFilterInputType!]
    aggregation: String
    defaultValue(value: JSON!): JSON!
    defaultValueMapping(value: [ValueMappingInput]): [ValueMapping]
    doNotOverrideDefaultValue(value: Boolean): Boolean
    hidden(value: Boolean): Boolean!
    tooltip(value: Boolean): Boolean
    min: Int
    max: Int
    unit: String
    context: JSON
    matchExact: Boolean
    distinctBy: String
    metadataKeyAsLabel: String
    filterOptionsMapping: FilterOptionsMappingType
    limitConfig: AdvancedFilterLimitConfigType
    optionLabelKeys: [String!]
    useOldWayToFetchOptions: Boolean
    entityType: String
    minDropdownSearchCharacters(value: Int): Int
    operator: Operator
    facets: [FacetInputType!]
    bucket: String
    includeDefaultValuesFromIntialValues: [String]
    defaultMatcher: Matchers
    allowedMatchers: [Matchers]
    matchersType: AdvancedFilterMatchersType
    matcherLabels: [MatcherLabelType!]
    containsLookup: ContainsLookupType
  }

  type FacetInputType {
    key: String
    type: AdvancedFilterTypes
    value: JSON
    lookups: [LookupInputType!]
    facets: [FacetInputType!]
  }

  input FacetInputInput {
    key: String
    type: AdvancedFilterTypes
    value: JSON
    lookups: [LookupInput!]
    facets: [FacetInputInput!]
  }

  type AdvancedFilterInputType {
    lookup: LookupInputType
    type: AdvancedFilterTypes!
    selectionOption: AutocompleteSelectionOptions
    parent_key: String
    key: JSON
    value: JSON!
    metadata_key_as_label: String
    item_types: [String]
    match_exact: Boolean
    match_not: Boolean
    inner_exact_matches: JSON
    aggregation: String
    returnIdAtIndex: Int
    distinct_by: String
    context: JSON
    operator: Operator
    bucket: String
    includeDefaultValuesFromIntialValues: [String]
    matchersType: AdvancedFilterMatchersType
    defaultValueMapping: [ValueMapping]
    minDropdownSearchCharacters: Int
    resolveDefaultValueToOptionIds: Boolean
    preferredOptionIds: String
  }

  type AdvancedFilters {
    advancedFilter(
      lookup: LookupInput
      type: AdvancedFilterTypes!
      selectionOption: AutocompleteSelectionOptions
      parentKey: String
      key: JSON
      itemTypes: [String]
      label: String
      isDisplayedByDefault: Boolean
      showTimeForDateFilter: Boolean
      advancedFilterInputForRetrievingOptions: [AdvancedFilterInput!]
      options: [DropdownOptionInput!]
      aggregation: String
      matchExact: Boolean
      min: Int
      max: Int
      unit: String
      context: JSON
      useOldWayToFetchOptions: Boolean
      entityType: String
      minDropdownSearchCharacters: Int
      distinctBy: String
      metadataKeyAsLabel: String
      filterOptionsMapping: FilterOptionsMappingInput
      limitConfig: AdvancedFilterLimitConfigInput
      optionLabelKeys: [String!]
      operator: Operator
      facets: [FacetInputInput!]
      bucket: String
      includeDefaultValuesFromIntialValues: [String]
      defaultMatcher: Matchers
      allowedMatchers: [Matchers]
      matchersType: AdvancedFilterMatchersType
      matcherLabels: [MatcherLabelInput!]
      containsLookup: ContainsLookupInput
      can: [String!]
    ): AdvancedFilter
  }

  type FilterMatchers {
    key: String!
    matchers: [String!]!
  }

  type LookupInputType {
    from: String!
    local_field: String!
    foreign_field: String!
    as: String!
    resolve_to_source_ids: Boolean
  }

  type JobPollResult {
    hasJob: Boolean!
    jobId: String
    status: String
    info: String
  }

  type Query {
    Entity(
      id: String!
      type: String!
      collection: Collection
      preferredLanguage: String
    ): Entity
    getElodyUser: Entity
    Entities(
      type: Entitytyping
      limit: Int
      skip: Int
      searchInputType: SearchInputType
      searchValue: SearchFilter!
      advancedSearchValue: [FilterInput]
      advancedFilterInputs: [AdvancedFilterInput!]!
      fetchPolicy: String
      preferredLanguage: String
      exactCount: Boolean
      prioritize: EntitiesPriorityInput
    ): EntitiesResults
    Tenants: EntitiesResults
    User: User
    UserPermissions: userPermissions
    Menu(name: String!): MenuWrapper
    EntityTypeSortOptions(entityType: String!): Entity!
    EntityTypeGroupByOptions(entityType: String!): GroupByOptions!
    DropzoneEntityToCreate: DropzoneEntityToCreate!
    PaginationLimitOptions: PaginationLimitOptions!
    PreviewComponents(entityType: String!): Entity
    PreviewElement: ColumnList
    BulkOperations(entityType: String!): Entity!
    CustomBulkOperations: Entity!
    BulkOperationCsvExportKeys(entityType: String!): BulkOperationCsvExportKeys!
    BulkOperationsRelationForm: WindowElement!
    EntitiesByAdvancedSearch(
      q: String!
      filter_by: String!
      query_by: String!
      query_by_weights: String!
      sort_by: String!
      limit: Int
      per_page: Int
      facet_by: String!
    ): EntitiesResults!
    EntitiesHistory(
      type: Entitytyping
      limit: Int
      skip: Int
      searchInputType: SearchInputType
      searchValue: SearchFilter!
      advancedSearchValue: [FilterInput]
      advancedFilterInputs: [AdvancedFilterInput!]!
      fetchPolicy: String
      preferredLanguage: String
    ): EntitiesResults
    EntityHistoryVersions(
      id: String!
      type: String!
      limit: Int
      skip: Int
    ): [EntityHistoryVersion!]!
    EntityHistoryVersionDetail(id: String!, type: String!, versionId: String!): Entity
    EntityHistoryVersionList(
      type: Entitytyping
      limit: Int
      skip: Int
      advancedFilterInputs: [AdvancedFilterInput!]!
    ): HistoryVersionResults!
    RelationLabelsForIds(
      ids: [String!]!
      types: [String!]!
      historyKeys: [String!]
      keyAsLabel: KeyAsLabelInput
    ): [KeyAndValue!]!
    GraphData(id: String!, graph: GraphElementInput!): JSON!
    PermissionMappingPerEntityType(type: String!): Boolean!
    PermissionMappingCreate(entityType: String!): Boolean!
    PermissionMapping(entities: [String]!): JSON!
    AdvancedPermission(
      permission: String!
      parentEntityId: String
      childEntityId: String
    ): JSON!
    AdvancedPermissions(
      permissions: [String!]!
      parentEntityId: String
      childEntityId: String
    ): [PermissionResult!]!
    CustomFormattersSettings: JSON!
    PermissionMappingEntityDetail(
      id: String!
      entityType: String!
    ): [PermissionMapping!]!
    GetDynamicForm(entityType: String): Form!
    GetRepetitiveForm: RepetitiveForm
    GeoFilterForMap: AdvancedFilters
    FilterMatcherMapping(keys: [String!]): [FilterMatchers!]!
    EntityTypeFilters(type: String!): Entity!
    FilterOptions(
      input: [AdvancedFilterInput!]!
      limit: Int!
      entityType: String!
    ): [DropdownOption!]!
    jobStatusForEntity(id: String!, type: String!): JobPollResult!
    mergePreview(id: String!, collection: Collection!): MergePreview!
    mergeEvaluations(
      ids: [String!]!
      collection: Collection!
      strategy: MergeSurvivorStrategy!
    ): [MergeEvaluation!]!
  }

  type Mutation {
    mutateEntityValues(
      id: String!
      formInput: EntityFormInput!
      collection: Collection!
      preferredLanguage: String
    ): Entity
    mergeEntities(
      survivorId: String!
      victimId: String!
      formInput: EntityFormInput!
      collection: Collection!
    ): Entity
    deleteData(
      id: String!
      path: Collection!
      deleteMediafiles: Boolean!
    ): String
    bulkDeleteEntities(
      ids: [String!]!
      path: Collection!
      deleteEntities: DeleteEntitiesInput
      skipItemsWithRelationDuringBulkDelete: [String!]
    ): String
    bulkAddRelations(
      entityIds: [String!]!
      relationEntityId: String!
      relationType: String!
    ): String
    addEntityRelations(
      id: String!
      relations: [BaseRelationValuesInput!]!
      collection: Collection!
    ): String
    bulkEditEntities(
      ids: [String!]!
      metadata: [MetadataValuesInput!]!
      relationsToAdd: [BaseRelationValuesInput!]!
      relationsToRemove: [BaseRelationValuesInput!]!
      relationsToReplace: [BaseRelationValuesInput!]!
      relationTypesToClear: [String!]
      collection: Collection
    ): BulkEditResult!
    updateMetadataWithCsv(entityType: String!, csv: String!): String
    bulkUpdateEntitiesWithJson(documents: [JSON!]!): BulkEditResult!
    setPrimaryMediafile(entityId: String!, mediafileId: String!): Entity!
    setPrimaryThumbnail(entityId: String!, mediafileId: String!): Entity!
  }

  enum ViewModes {
    ViewModesList
    ViewModesGrid
    ViewModesMedia
      @deprecated(reason: "We use the new mediaviewer integrated in previews")
    ViewModesMap
    ViewModesPipeline
    Table
  }

  type PermissionMapping {
    permission: Permission!
    hasPermission: Boolean!
  }

  enum CustomFormatterTypes {
    link
    pill
    regexpMatch
  }

  type LinkFormatter {
    link: String!
    label: String!
    value: String!
    customLabel: String
    openInNewTab: Boolean
    icon: DamsIcons
    background: String
    text: String
  }

  type PillFormatter {
    background: String!
    text: String!
    icon: DamsIcons
    spin: Boolean
  }

  type RegexpMatchFormatter {
    value: String!
  }

  union Formatters = LinkFormatter | PillFormatter | RegexpMatchFormatter

  type EntityButtonStyle {
    background: String
    text: String
  }

  type EntityButtonConfig {
    label: String!
    icon: String
    mutation: String!
    style: EntityButtonStyle
  }

  type RepetitiveStepHostMark {
    relationType(input: String!): String!
    label(input: String): String
  }

  type RepetitiveStepScope {
    step(input: String!): String!
    relationType(input: String!): String!
    filterKey(input: String): String
  }

  input RepetitiveRelationMetadataFieldInput {
    formMetadataKey: String!
    relationMetadataKey: String!
    asArray: Boolean
  }

  type RepetitiveRelationMetadataField {
    formMetadataKey: String!
    relationMetadataKey: String!
    asArray: Boolean
  }

  type RepetitiveStepRelation {
    to(input: String!): String!
    relationType(input: String!): String!
    createWhen(input: RepetitiveRelationTrigger!): RepetitiveRelationTrigger!
    metadataFields(
      input: [RepetitiveRelationMetadataFieldInput!]
    ): [RepetitiveRelationMetadataField!]
  }

  input RepetitiveStepOverviewFieldInput {
    key: String!
    label: String!
  }

  type RepetitiveStepOverviewField {
    key: String!
    label: String!
  }

  input RepetitiveCreatableTypeInput {
    label: String!
    entityType: String!
    createForm: String!
  }

  type RepetitiveCreatableType {
    label: String!
    entityType: String!
    createForm: String!
  }

  type RepetitiveStep {
    key(input: String!): String!
    label(input: String): String
    entityType(input: String!): String!
    createForm(input: String!): String!
    showBackButton(input: Boolean): Boolean
    skipSearchIfPriorIsNew(input: Boolean): Boolean
    metadataOnly(input: Boolean): Boolean
    acceptedTypes(input: [String!]): [String!]
    pickerQuery(input: String!): String
    pickerFiltersQuery(input: String): String
    pickerFiltersCollapsed(input: Boolean): Boolean
    maxSelection(input: Int): Int
    overviewFields(
      input: [RepetitiveStepOverviewFieldInput!]
    ): [RepetitiveStepOverviewField!]
    creatableTypes(
      input: [RepetitiveCreatableTypeInput!]
    ): [RepetitiveCreatableType!]
    creatableTypeFromParentKey(input: String): String
    terminalActionLabel(input: String): String
    scopeToRelationOf: RepetitiveStepScope
    markCurrentOnHost: RepetitiveStepHostMark
    relations: [RepetitiveStepRelation!]
    entityPickerSearchConfig(
      input: EntityPickerSearchConfigInput
    ): EntityPickerSearchConfig
  }

  type RepetitiveFinalizeRelation {
    toAllOf(input: String!): String!
    relationType(input: String!): String!
    createWhen(input: RepetitiveRelationTrigger!): RepetitiveRelationTrigger!
  }

  type RepetitiveMetadataPrefill {
    key(input: String!): String!
    value(input: JSON!): JSON!
  }

  type RepetitiveFinalize {
    label(input: String): String
    entityType(input: String!): String!
    createForm(input: String!): String!
    creatableTypes(
      input: [RepetitiveCreatableTypeInput!]
    ): [RepetitiveCreatableType!]
    relations: [RepetitiveFinalizeRelation!]!
    prefillMetadata: [RepetitiveMetadataPrefill!]
  }

  type RepetitiveHostFinalize {
    fromStep(input: String!): String!
    relationType(input: String!): String!
    replaceExisting(input: Boolean): Boolean
  }

  type RepetitiveForm {
    label(input: String): String
    repeatable(input: Boolean!): Boolean!
    linear(input: Boolean): Boolean
    startOnFirstStep(input: Boolean): Boolean
    refetchOnFinish(input: Boolean): Boolean
    returnsSelection(input: Boolean): Boolean
    routeToStep(input: String): String
    routeToRoute(input: String): String
    steps: [RepetitiveStep!]!
    finalize: RepetitiveFinalize
    finalizeOnHost: RepetitiveHostFinalize
  }
`;
