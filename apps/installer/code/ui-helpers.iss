function ColumnWidth(Page: TWizardPage; ColumnCount: Integer): Integer;
begin
  Result := (Page.SurfaceWidth - (ColumnCount - 1) * ScaleX(ColumnGap)) div ColumnCount;
end;

function ColumnLeft(Page: TWizardPage; ColumnIndex, ColumnCount: Integer): Integer;
begin
  Result := ColumnIndex * (ColumnWidth(Page, ColumnCount) + ScaleX(ColumnGap));
end;

function RowTop(RowIndex: Integer): Integer;
begin
  Result := RowIndex * ScaleY(FieldRowHeight);
end;

function AddLabel(Page: TWizardPage; Left, Top, Width, Height: Integer; const Caption: string): TNewStaticText;
begin
  Result := TNewStaticText.Create(Page);
  Result.Parent := Page.Surface;
  Result.AutoSize := False;
  Result.WordWrap := True;
  Result.SetBounds(Left, Top, Width, Height);
  Result.Caption := Caption;
end;

function AddHint(Page: TWizardPage; Left, Top, Width, Height: Integer; const Caption: string): TNewStaticText;
begin
  Result := AddLabel(Page, Left, Top, Width, Height, Caption);
  Result.Font.Color := clGrayText;
end;

function AddField(Page: TWizardPage; ColumnIndex, ColumnCount, RowIndex: Integer; const Caption, Text: string): TNewEdit;
var
  Left: Integer;
  Width: Integer;
begin
  Left := ColumnLeft(Page, ColumnIndex, ColumnCount);
  Width := ColumnWidth(Page, ColumnCount);
  AddLabel(Page, Left, RowTop(RowIndex), Width, ScaleY(16), Caption);
  Result := TNewEdit.Create(Page);
  Result.Parent := Page.Surface;
  Result.SetBounds(Left, RowTop(RowIndex) + ScaleY(18), Width, ScaleY(23));
  Result.Text := Text;
end;

function AddButton(Page: TWizardPage; ColumnIndex, ColumnCount, RowIndex: Integer; const Caption: string): TNewButton;
begin
  Result := TNewButton.Create(Page);
  Result.Parent := Page.Surface;
  Result.SetBounds(ColumnLeft(Page, ColumnIndex, ColumnCount), RowTop(RowIndex) + ScaleY(17), ColumnWidth(Page, ColumnCount), ScaleY(25));
  Result.Caption := Caption;
end;

function AddStatus(Page: TWizardPage; RowIndex: Integer): TNewStaticText;
begin
  Result := AddLabel(Page, 0, RowTop(RowIndex), Page.SurfaceWidth, ScaleY(40), '');
end;

function AddChoice(Page: TWizardPage; RowIndex: Integer; const Caption, Hint: string; IsChecked: Boolean): TNewRadioButton;
begin
  Result := TNewRadioButton.Create(Page);
  Result.Parent := Page.Surface;
  Result.SetBounds(0, RowTop(RowIndex), Page.SurfaceWidth, ScaleY(20));
  Result.Caption := Caption;
  Result.Font.Style := [fsBold];
  Result.Checked := IsChecked;
  AddHint(Page, ScaleX(20), RowTop(RowIndex) + ScaleY(22), Page.SurfaceWidth - ScaleX(20), ScaleY(32), Hint);
end;

procedure AddInfo(Page: TWizardPage; ColumnIndex, ColumnCount, RowIndex: Integer; const Caption, Value: string);
var
  Left: Integer;
  Width: Integer;
  ValueLabel: TNewStaticText;
begin
  Left := ColumnLeft(Page, ColumnIndex, ColumnCount);
  Width := ColumnWidth(Page, ColumnCount);
  AddHint(Page, Left, RowTop(RowIndex), Width, ScaleY(16), Caption);
  ValueLabel := AddLabel(Page, Left, RowTop(RowIndex) + ScaleY(18), Width, ScaleY(28), Value);
  ValueLabel.Font.Size := 14;
  ValueLabel.Font.Style := [fsBold];
end;

procedure ShowStatus(StatusLabel: TNewStaticText; const StatusText: string; IsSuccess: Boolean);
begin
  if IsSuccess then
    StatusLabel.Font.Color := clGreen
  else
    StatusLabel.Font.Color := clRed;
  StatusLabel.Caption := StatusText;
end;
