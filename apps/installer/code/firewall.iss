procedure RemoveFirewallRule(const RuleName: string);
begin
  RunProgram(ExpandConstant('{sys}\netsh.exe'), 'advfirewall firewall delete rule name="' + RuleName + '"');
end;

procedure AddFirewallRule(const RuleName, Port: string);
begin
  RemoveFirewallRule(RuleName);
  RunProgram(ExpandConstant('{sys}\netsh.exe'), 'advfirewall firewall add rule name="' + RuleName + '" dir=in action=allow protocol=TCP localport=' + Port + ' profile=any');
end;

procedure OpenFirewallPorts(const FrontendPort, BackendPort: string);
begin
  AddFirewallRule(FrontendFirewallRule, FrontendPort);
  AddFirewallRule(BackendFirewallRule, BackendPort);
end;

procedure CloseFirewallPorts;
begin
  RemoveFirewallRule(FrontendFirewallRule);
  RemoveFirewallRule(BackendFirewallRule);
end;